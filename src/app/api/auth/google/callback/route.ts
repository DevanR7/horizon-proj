import { NextRequest, NextResponse } from "next/server";
import { exchangeGoogleCodeForUser } from "@/lib/google-auth";
import prisma from "@/lib/prisma";
import { COOKIE_NAME, createSession, getSessionCookieOptions } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit-log";
import crypto from "crypto";
import {
  TWO_FACTOR_CHALLENGE_COOKIE,
  create2FAChallengeToken,
} from "@/lib/two-factor";
import { maskEmail, getSafeRedirectUrl } from "@/lib/utils";
import { getClientIp, consumeRateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const searchParams = request.nextUrl.searchParams;
  const clientIp = getClientIp(request.headers);
  const userAgent = request.headers.get("user-agent") || "Unknown";

  const redirectCookie = request.cookies.get("google_oauth_redirect")?.value;
  const targetRedirect = getSafeRedirectUrl(redirectCookie, "/admin");

  // Rate Limiting OAuth: Maksimal 10 request per menit per IP untuk mencegah callback flooding
  const oauthRateLimit = consumeRateLimit(`oauth:${clientIp}`, 10, 60 * 1000);
  if (!oauthRateLimit.allowed) {
    return NextResponse.redirect(
      new URL("/admin/login?error=too_many_requests", origin)
    );
  }

  // 1. Tangani jika pengguna membatalkan izin di layar Google
  const errorParam = searchParams.get("error");
  if (errorParam) {
    const res = NextResponse.redirect(
      new URL("/admin/login?error=google_cancelled", origin)
    );
    res.cookies.delete("google_oauth_state");
    res.cookies.delete("google_oauth_redirect");
    return res;
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const storedState = request.cookies.get("google_oauth_state")?.value;

  // 2. Validasi CSRF state dengan Constant-Time Comparison (Anti-Timing Attack)
  const isStateMatch =
    typeof state === "string" &&
    typeof storedState === "string" &&
    state.length === storedState.length &&
    crypto.timingSafeEqual(Buffer.from(state), Buffer.from(storedState));

  if (!code || !isStateMatch) {
    await recordAuditLog({
      action: "OAUTH_FAILED",
      email: "unknown",
      ipAddress: clientIp,
      userAgent,
      details: "Invalid or expired OAuth state token (CSRF mismatch)",
    });

    const res = NextResponse.redirect(
      new URL("/admin/login?error=csrf_detected", origin)
    );
    res.cookies.delete("google_oauth_state");
    res.cookies.delete("google_oauth_redirect");
    return res;
  }

  try {
    // 3. Tukar auth code dengan profil Google
    const googleUser = await exchangeGoogleCodeForUser(code, origin);
    const email = googleUser.email.trim().toLowerCase();

    // 4. Validasi kepemilikan admin: Cek apakah email terdaftar sebagai ADMIN di basis data
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || user.role !== "ADMIN") {
      await recordAuditLog({
        action: "OAUTH_FAILED",
        email,
        userId: user?.id ?? null,
        ipAddress: clientIp,
        userAgent,
        details: "Google account is not registered as an administrator",
      });

      const deniedUrl = new URL("/admin/login", origin);
      deniedUrl.searchParams.set("error", "unauthorized_google");
      deniedUrl.searchParams.set("email", maskEmail(email));

      const res = NextResponse.redirect(deniedUrl);
      res.cookies.delete("google_oauth_state");
      res.cookies.delete("google_oauth_redirect");
      return res;
    }

    // Perbarui nama admin jika di database masih kosong
    if (!user.name && googleUser.name) {
      try {
        await prisma.user.update({
          where: { id: user.id },
          data: { name: googleUser.name },
        });
      } catch (e) {
        // Abaikan jika ada konflik minor saat update nama
      }
    }

    // 5. Jika admin mengaktifkan Two-Factor Authentication (2FA), simpan challenge di httpOnly cookie
    if (user.twoFactorEnabled && user.twoFactorSecret) {
      const challengeToken = await create2FAChallengeToken(
        user.id,
        user.email,
        true,
        user.tokenVersion ?? 1
      );

      const twoFactorUrl = new URL("/admin/login", origin);
      twoFactorUrl.searchParams.set("step", "2fa");
      twoFactorUrl.searchParams.set("email", maskEmail(user.email));
      if (targetRedirect !== "/admin") {
        twoFactorUrl.searchParams.set("redirect", targetRedirect);
      }

      const res = NextResponse.redirect(twoFactorUrl);
      res.cookies.set(TWO_FACTOR_CHALLENGE_COOKIE, challengeToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 5,
      });
      res.cookies.delete("google_oauth_state");
      res.cookies.delete("google_oauth_redirect");
      return res;
    }

    // 6. Terbitkan tiket sesi login JWT dengan tokenVersion
    const sessionToken = await createSession(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        tokenVersion: user.tokenVersion ?? 1,
      },
      true // Default 30 hari untuk OAuth
    );

    await recordAuditLog({
      action: "OAUTH_SUCCESS",
      email: user.email,
      userId: user.id,
      ipAddress: clientIp,
      userAgent,
      details: "Google OAuth 2.0 authentication successful",
    });

    // 7. Alihkan ke halaman tujuan admin dengan cookie sesi terikat & cookie state dibersihkan
    const successRes = NextResponse.redirect(new URL(targetRedirect, origin));
    successRes.cookies.set(COOKIE_NAME, sessionToken, getSessionCookieOptions(true));
    successRes.cookies.delete("google_oauth_state");
    successRes.cookies.delete("google_oauth_redirect");
    return successRes;
  } catch (err: any) {
    console.error("[Google Auth Callback] Error:", err);
    const errRes = NextResponse.redirect(
      new URL("/admin/login?error=google_auth_failed", origin)
    );
    errRes.cookies.delete("google_oauth_state");
    errRes.cookies.delete("google_oauth_redirect");
    return errRes;
  }
}

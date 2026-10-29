import { NextRequest, NextResponse } from "next/server";
import { exchangeGoogleCodeForUser } from "@/lib/google-auth";
import prisma from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit-log";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const searchParams = request.nextUrl.searchParams;
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "127.0.0.1";
  const userAgent = request.headers.get("user-agent") || "Unknown";

  // 1. Tangani jika pengguna membatalkan izin di layar Google
  const errorParam = searchParams.get("error");
  if (errorParam) {
    const res = NextResponse.redirect(
      new URL("/admin/login?error=google_cancelled", origin)
    );
    res.cookies.delete("google_oauth_state");
    return res;
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const storedState = request.cookies.get("google_oauth_state")?.value;

  // 2. Validasi CSRF state
  if (!code || !state || !storedState || state !== storedState) {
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
      deniedUrl.searchParams.set("email", email);

      const res = NextResponse.redirect(deniedUrl);
      res.cookies.delete("google_oauth_state");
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

    // 5. Terbitkan tiket sesi login JWT dengan tokenVersion
    await createSession(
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

    // 6. Alihkan ke dasbor admin dengan cookie state dibersihkan
    const successRes = NextResponse.redirect(new URL("/admin", origin));
    successRes.cookies.delete("google_oauth_state");
    return successRes;
  } catch (err: any) {
    console.error("[Google Auth Callback] Error:", err);
    const errRes = NextResponse.redirect(
      new URL("/admin/login?error=google_auth_failed", origin)
    );
    errRes.cookies.delete("google_oauth_state");
    return errRes;
  }
}

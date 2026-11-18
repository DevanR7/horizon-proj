import { NextRequest, NextResponse } from "next/server";
import { isGoogleAuthConfigured, buildGoogleAuthUrl } from "@/lib/google-auth";
import { getSafeRedirectUrl } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const rawRedirect = request.nextUrl.searchParams.get("redirect");
  const safeRedirect = rawRedirect ? getSafeRedirectUrl(rawRedirect) : null;

  // Jika kredensial belum diisi di .env, arahkan kembali dengan info petunjuk
  if (!isGoogleAuthConfigured()) {
    const errorUrl = new URL("/admin/login?error=google_unconfigured", origin);
    if (safeRedirect) {
      errorUrl.searchParams.set("redirect", safeRedirect);
    }
    return NextResponse.redirect(errorUrl);
  }

  try {
    // Generate secure CSRF state token
    const state = crypto.randomUUID();
    const googleAuthUrl = buildGoogleAuthUrl(origin, state);

    const response = NextResponse.redirect(googleAuthUrl);

    // Simpan state dalam httpOnly cookie dengan masa aktif 10 menit
    response.cookies.set("google_oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 10,
    });

    // Simpan target redirect yang diminta (jika valid) untuk diteruskan setelah login
    if (safeRedirect && safeRedirect !== "/admin") {
      response.cookies.set("google_oauth_redirect", safeRedirect, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 10,
      });
    }

    return response;
  } catch (error) {
    console.error("[Google OAuth] Init error:", error);
    return NextResponse.redirect(
      new URL("/admin/login?error=google_init_failed", origin)
    );
  }
}

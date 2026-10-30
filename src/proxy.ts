import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken, COOKIE_NAME } from "@/lib/session-token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const lowerPath = cleanPath.toLowerCase();

  // Bypass rute logout dan recovery darurat agar tidak terjadi redirect loop
  if (lowerPath === "/admin/logout" || lowerPath === "/admin/recovery") {
    return NextResponse.next();
  }

  // Hanya periksa rute /admin dan /api/admin (case-insensitive protection)
  const isAdminRoute = lowerPath.startsWith("/admin");
  const isAdminApiRoute = lowerPath.startsWith("/api/admin");

  if (!isAdminRoute && !isAdminApiRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  const isAuthenticated = Boolean(session && session.role === "ADMIN");

  // Jika membuka halaman login tapi sudah login, redirect ke /admin
  if (lowerPath === "/admin/login") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Jika belum login:
  if (!isAuthenticated) {
    // Jika request ke API admin, kirim 401 Unauthorized JSON
    if (isAdminApiRoute) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized: Admin session required.",
        },
        { status: 401 }
      );
    }

    // Jika request ke halaman /admin, redirect ke /admin/login (cegah open redirect)
    const loginUrl = new URL("/admin/login", request.url);
    const safeRedirect = cleanPath.startsWith("/") && !cleanPath.startsWith("//") ? cleanPath : "/admin";
    loginUrl.searchParams.set("redirect", safeRedirect);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

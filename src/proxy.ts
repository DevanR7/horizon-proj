import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken, COOKIE_NAME } from "@/lib/session-token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cleanPath = pathname.replace(/\/+$/, "") || "/";

  // Bypass rute logout dan recovery darurat agar tidak terjadi redirect loop
  if (cleanPath === "/admin/logout" || cleanPath === "/admin/recovery") {
    return NextResponse.next();
  }

  // Hanya periksa rute /admin dan /api/admin
  const isAdminRoute = cleanPath.startsWith("/admin");
  const isAdminApiRoute = cleanPath.startsWith("/api/admin");

  if (!isAdminRoute && !isAdminApiRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  const isAuthenticated = Boolean(session && session.role === "ADMIN");

  // Jika membuka halaman login tapi sudah login, redirect ke /admin
  if (cleanPath === "/admin/login") {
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

    // Jika request ke halaman /admin, redirect ke /admin/login
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("redirect", cleanPath);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

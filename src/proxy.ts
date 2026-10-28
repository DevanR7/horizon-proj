import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET_KEY = new TextEncoder().encode(
  process.env.SESSION_SECRET || "horizon-oxblood-enclave-master-key-32chars-min!"
);

const COOKIE_NAME = "admin_session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bypass route logout agar tidak terjadi redirect loop
  if (pathname === "/admin/logout") {
    return NextResponse.next();
  }

  // Hanya periksa rute /admin dan /api/admin
  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminApiRoute = pathname.startsWith("/api/admin");

  if (!isAdminRoute && !isAdminApiRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;
  let isAuthenticated = false;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, SECRET_KEY);
      if (payload && payload.role === "ADMIN") {
        isAuthenticated = true;
      }
    } catch {
      isAuthenticated = false;
    }
  }

  // Jika membuka halaman login tapi sudah login, redirect ke /admin
  if (pathname === "/admin/login") {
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
        { error: "Unauthorized: Admin session required." },
        { status: 401 }
      );
    }

    // Jika request ke halaman /admin, redirect ke /admin/login
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

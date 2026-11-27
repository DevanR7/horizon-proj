import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  assertSameOrigin,
  getVerifiedSession,
  deleteSession,
  revokeUserSessions,
} from "@/lib/auth";
import { TWO_FACTOR_CHALLENGE_COOKIE, TWO_FACTOR_SETUP_COOKIE } from "@/lib/two-factor";
import { recordAuditLog } from "@/lib/audit-log";
import { getClientIp } from "@/lib/rate-limit";

async function handleLogout(request: NextRequest) {
  try {
    assertSameOrigin(request.headers);
  } catch {
    return NextResponse.json(
      { success: false, error: "Permintaan lintas domain (CSRF) ditolak." },
      { status: 403 }
    );
  }

  const session = await getVerifiedSession();
  const clientIp = getClientIp(request.headers);
  const userAgent = request.headers.get("user-agent") || "Unknown";

  if (session) {
    await recordAuditLog({
      action: "LOGOUT",
      email: session.email,
      userId: session.userId,
      ipAddress: clientIp,
      userAgent,
      details: "Admin manually terminated session",
    });

    // Cabut versi token agar token yang tersimpan di cache klien tidak bisa dipakai ulang
    if (session.userId) {
      await revokeUserSessions(session.userId);
    }
  }

  await deleteSession();

  const url = new URL("/admin/login?session_expired=1", request.url);
  const response = NextResponse.redirect(url, { status: 303 });
  response.cookies.delete(COOKIE_NAME);
  response.cookies.delete(TWO_FACTOR_CHALLENGE_COOKIE);
  response.cookies.delete(TWO_FACTOR_SETUP_COOKIE);

  // OWASP Standard: Hapus seluruh cache browser, cookie sesi, dan storage (localStorage/sessionStorage) saat logout
  response.headers.set("Clear-Site-Data", '"cache", "cookies", "storage"');
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method Not Allowed: Gunakan POST untuk keluar dari sesi." },
    { status: 405, headers: { Allow: "POST" } }
  );
}

export async function POST(request: NextRequest) {
  return handleLogout(request);
}

import { NextRequest, NextResponse } from "next/server";
import { getSession, deleteSession, revokeUserSessions } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit-log";
import { getClientIp } from "@/lib/rate-limit";

async function handleLogout(request: NextRequest) {
  const session = await getSession();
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

  const url = new URL("/admin/login", request.url);
  const response = NextResponse.redirect(url);

  // OWASP Standard: Hapus seluruh cache browser, cookie sesi, dan storage (localStorage/sessionStorage) saat logout
  response.headers.set("Clear-Site-Data", '"cache", "cookies", "storage"');
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
}

export async function GET(request: NextRequest) {
  return handleLogout(request);
}

export async function POST(request: NextRequest) {
  return handleLogout(request);
}

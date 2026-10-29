import { NextRequest, NextResponse } from "next/server";
import { getSession, deleteSession, revokeUserSessions } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit-log";

async function handleLogout(request: NextRequest) {
  const session = await getSession();
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "127.0.0.1";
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
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  return handleLogout(request);
}

export async function POST(request: NextRequest) {
  return handleLogout(request);
}

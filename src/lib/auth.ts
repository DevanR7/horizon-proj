import { SignJWT } from "jose";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import {
  COOKIE_NAME,
  SessionPayload,
  getSecretKey,
  verifySessionToken,
} from "./session-token";

export { COOKIE_NAME, getSecretKey, verifySessionToken };
export type { SessionPayload };

/**
 * Membuat sesi JWT admin baru dan menyimpannya di httpOnly cookie.
 */
export async function createSession(
  payload: SessionPayload,
  remember = false
): Promise<string> {
  const expiresIn = remember ? "30d" : "1d";
  const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24;

  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  return token;
}

/**
 * Membaca dan memvalidasi sesi administrator dari request cookie.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Menghapus cookie sesi saat logout.
 */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Mencabut seluruh sesi aktif pengguna dengan menaikkan tokenVersion di basis data.
 */
export async function revokeUserSessions(userId: number): Promise<void> {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { tokenVersion: { increment: 1 } },
    });
  } catch (error) {
    console.error("[Auth] Gagal mencabut sesi pengguna:", error);
  }
}

/**
 * Guard administrator untuk Server Actions & Route Handlers.
 * Opsi verifyDatabase akan memvalidasi tokenVersion langsung ke basis data untuk memastikan sesi belum dicabut.
 */
export async function requireAdmin(
  verifyDatabase = false
): Promise<SessionPayload> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("UNAUTHORIZED: Akses ditolak. Sesi administrator diperlukan.");
  }

  if (verifyDatabase && session.userId) {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { role: true, tokenVersion: true },
    });

    if (
      !user ||
      user.role !== "ADMIN" ||
      (session.tokenVersion && user.tokenVersion !== session.tokenVersion)
    ) {
      await deleteSession();
      throw new Error(
        "UNAUTHORIZED: Sesi administrator telah kedaluwarsa atau dicabut. Silakan login kembali."
      );
    }
  }

  return session;
}

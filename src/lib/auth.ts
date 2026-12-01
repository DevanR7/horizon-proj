import { cache } from "react";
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

const getSessionUserById = cache(async (userId: number) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      avatarUrl: true,
      role: true,
      tokenVersion: true,
    },
  });
});

export function getSessionCookieOptions(remember = false) {
  const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

/**
 * Validasi header Origin/Referer untuk mencegah Cross-Site Request Forgery (CSRF) pada Route Handlers bermutasi.
 */
export function assertSameOrigin(
  headerStore: Headers | { get(name: string): string | null }
): void {
  const host = (
    headerStore.get("x-forwarded-host") ||
    headerStore.get("host") ||
    ""
  )
    .split(",")[0]
    .trim()
    .toLowerCase();

  if (!host) {
    throw new Error("FORBIDDEN: Header Host tidak valid.");
  }

  const origin = headerStore.get("origin");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      throw new Error("FORBIDDEN: Header Origin tidak valid.");
    }
    if (originHost !== host) {
      throw new Error("FORBIDDEN: Permintaan lintas domain (CSRF) ditolak.");
    }
    return;
  }

  const referer = headerStore.get("referer");
  if (referer) {
    let refererHost = "";
    try {
      refererHost = new URL(referer).host.toLowerCase();
    } catch {
      throw new Error("FORBIDDEN: Header Referer tidak valid.");
    }
    if (refererHost !== host) {
      throw new Error("FORBIDDEN: Permintaan lintas domain (CSRF) ditolak.");
    }
    return;
  }

  const fetchSite = headerStore.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    throw new Error("FORBIDDEN: Konteks Sec-Fetch-Site lintas situs ditolak.");
  }
}

/**
 * Membuat sesi JWT admin baru dan menyimpannya di httpOnly cookie.
 */
export async function createSession(
  payload: SessionPayload,
  remember = false
): Promise<string> {
  const expiresIn = remember ? "30d" : "1d";

  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, getSessionCookieOptions(remember));

  return token;
}

/**
 * Membaca dan memvalidasi tanda tangan kriptografi sesi administrator dari request cookie.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Membaca sesi dan memverifikasi keberadaan akun, peran ADMIN, serta kecocokan tokenVersion di database.
 * Aman dipanggil dari Server Components tanpa memicu error mutasi cookie.
 */
export async function getVerifiedSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN" || !session.userId) {
    return null;
  }

  const user = await getSessionUserById(session.userId);

  if (
    !user ||
    user.role !== "ADMIN" ||
    typeof session.tokenVersion !== "number" ||
    user.tokenVersion !== session.tokenVersion
  ) {
    return null;
  }

  return {
    ...session,
    email: user.email,
    name: user.name ?? null,
    avatarUrl: user.avatarUrl ?? null,
    role: user.role,
    tokenVersion: user.tokenVersion,
  };
}

/**
 * Menghapus cookie sesi saat logout (diabaikan dengan aman jika dipanggil di Server Component).
 */
export async function deleteSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
  } catch {
    // Server Components tidak mengizinkan mutasi cookie selama fase render
  }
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
 * Guard administrator untuk Server Actions, Route Handlers, dan halaman Admin.
 * Secara default memvalidasi tokenVersion langsung ke basis data agar sesi yang dicabut/dihapus langsung ditolak.
 */
export async function requireAdmin(
  verifyDatabase = true
): Promise<SessionPayload> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN" || !session.userId) {
    throw new Error("UNAUTHORIZED: Akses ditolak. Sesi administrator diperlukan.");
  }

  if (verifyDatabase) {
    const user = await getSessionUserById(session.userId);

    if (
      !user ||
      user.role !== "ADMIN" ||
      typeof session.tokenVersion !== "number" ||
      user.tokenVersion !== session.tokenVersion
    ) {
      await deleteSession();
      throw new Error(
        "UNAUTHORIZED: Sesi administrator telah kedaluwarsa atau dicabut. Silakan login kembali."
      );
    }

    return {
      ...session,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion,
    };
  }

  return session;
}

/**
 * Memperpanjang sesi administrator yang sedang aktif tanpa harus login ulang.
 * Mengambil payload sesi saat ini, memverifikasi user di basis data, lalu menerbitkan JWT baru.
 */
export async function refreshSession(): Promise<{ success: boolean; expiresAt?: number }> {
  const session = await getSession();
  if (!session || !session.userId) {
    return { success: false };
  }

  const user = await getSessionUserById(session.userId);

  if (
    !user ||
    user.role !== "ADMIN" ||
    typeof session.tokenVersion !== "number" ||
    user.tokenVersion !== session.tokenVersion
  ) {
    await deleteSession();
    return { success: false };
  }

  const now = Math.floor(Date.now() / 1000);
  const remaining = (session.exp || 0) - now;
  const isRemember = remaining > 60 * 60 * 24 * 2;

  const newPayload: SessionPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    tokenVersion: user.tokenVersion,
  };

  await createSession(newPayload, isRemember);
  const updatedSession = await getSession();

  return {
    success: true,
    expiresAt: updatedSession?.exp ? updatedSession.exp * 1000 : Date.now() + 24 * 60 * 60 * 1000,
  };
}

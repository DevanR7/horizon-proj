"use server";

import {
  deleteSession,
  getSession,
  getVerifiedSession,
  refreshSession,
} from "@/lib/auth";
import { isTransientPrismaError } from "@/lib/prisma";

export interface SessionStatusResult {
  authenticated: boolean;
  email?: string;
  remainingSeconds: number;
  expiresAt: number; // Milliseconds timestamp
  transientError?: boolean;
}

/**
 * Memeriksa status sesi administrator saat ini (termasuk validitas tokenVersion di DB) dan sisa waktu kedaluwarsa JWT.
 * Jika database mengalami gangguan jaringan sesaat, fallback ke tanda tangan JWT yang valid agar sesi UI tidak terputus palsu.
 */
export async function checkSessionStatusAction(): Promise<SessionStatusResult> {
  try {
    const session = await getVerifiedSession();
    if (!session || !session.exp) {
      await deleteSession();
      return { authenticated: false, remainingSeconds: 0, expiresAt: 0 };
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    const remainingSeconds = Math.max(0, session.exp - nowSeconds);

    return {
      authenticated: remainingSeconds > 0,
      email: session.email,
      remainingSeconds,
      expiresAt: session.exp * 1000,
    };
  } catch (err) {
    if (isTransientPrismaError(err)) {
      console.warn(
        "[SessionAction] Gangguan koneksi DB transien saat verifikasi sesi, menggunakan fallback JWT sementara."
      );
      const fallback = await getSession().catch(() => null);
      if (fallback && fallback.role === "ADMIN" && fallback.exp) {
        const nowSeconds = Math.floor(Date.now() / 1000);
        const remainingSeconds = Math.max(0, fallback.exp - nowSeconds);
        if (remainingSeconds > 0) {
          return {
            authenticated: true,
            email: fallback.email,
            remainingSeconds,
            expiresAt: fallback.exp * 1000,
            transientError: true,
          };
        }
      }
    }

    console.error("[SessionAction] checkSessionStatusAction error:", err);
    return { authenticated: false, remainingSeconds: 0, expiresAt: 0 };
  }
}

/**
 * Memperpanjang sesi administrator yang sedang aktif tanpa perlu logout atau login ulang.
 */
export async function refreshAdminSessionAction(): Promise<{
  success: boolean;
  expiresAt?: number;
  transientError?: boolean;
}> {
  try {
    return await refreshSession();
  } catch (err) {
    if (isTransientPrismaError(err)) {
      console.warn("[SessionAction] Gangguan koneksi DB transien saat perpanjang sesi:", err);
      return { success: false, transientError: true };
    }
    console.error("[SessionAction] refreshAdminSessionAction error:", err);
    return { success: false };
  }
}

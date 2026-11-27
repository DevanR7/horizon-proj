import { jwtVerify, SignJWT } from "jose";

export const COOKIE_NAME = "admin_session";

export interface SessionPayload {
  userId: number;
  email: string;
  role: string;
  tokenVersion?: number;
  exp?: number;
  iat?: number;
}

/**
 * Mendapatkan SECRET_KEY untuk enkripsi dan verifikasi JWT.
 * Melemparkan error fatal jika belum dikonfigurasi di lingkungan produksi.
 */
export function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "FATAL SECURITY CONFIGURATION: SESSION_SECRET wajib dikonfigurasi di lingkungan produksi!"
      );
    }
    return new TextEncoder().encode(
      "horizon-oxblood-enclave-dev-fallback-key-32chars!"
    );
  }
  return new TextEncoder().encode(secret);
}

/**
 * Verifikasi token string secara mandiri (ringan, tanpa dependensi DB, aman untuk proxy/middleware).
 */
export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}


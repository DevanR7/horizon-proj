import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = process.env.SESSION_SECRET;
if (!secret && process.env.NODE_ENV === "production") {
  console.error("FATAL SECURITY WARNING: SESSION_SECRET is not configured in production environment!");
}

const SECRET_KEY = new TextEncoder().encode(
  secret || "horizon-oxblood-enclave-master-key-32chars-min!"
);

const COOKIE_NAME = "admin_session";


export interface SessionPayload {
  userId: number;
  email: string;
  role: string;
}

export async function createSession(payload: SessionPayload, remember = false) {
  const expiresIn = remember ? "30d" : "1d";
  const maxAge = remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24;

  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(SECRET_KEY);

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

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Enforce administrator session guard for Server Actions & API handlers.
 * Throws an error or returns the authenticated session payload.
 */
export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    throw new Error("UNAUTHORIZED: Akses ditolak. Sesi administrator diperlukan.");
  }
  return session;
}


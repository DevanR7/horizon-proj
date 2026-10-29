import { generateSecret, generateURI, verifySync } from "otplib";
import QRCode from "qrcode";
import { SignJWT, jwtVerify } from "jose";
import { getSecretKey } from "./session-token";

export interface TwoFactorSetupData {
  secret: string;
  qrCodeUrl: string;
  uri: string;
}

export interface TwoFactorChallengePayload {
  userId: number;
  email: string;
  remember: boolean;
  type: "2fa_challenge";
}

/**
 * Menghasilkan secret TOTP baru dan QR Code Data URL untuk Google Authenticator / 2FAS / Aegis.
 * Didesain bersih tanpa kata kunci yang memicu false-positive auto-brand matching (seperti 'miro' atau 'strato').
 */
export async function generateTwoFactorSetup(
  email: string,
  displayName?: string | null,
  issuerName = "Horizon Portfolio"
): Promise<TwoFactorSetupData> {
  const secret = generateSecret();

  // Gunakan nama akun bersih "Devan" agar tidak memicu substring matching aplikasi authenticator
  // (misal: "Administrator" memicu brand "STRATO", dan "ramiro" memicu brand "Miro")
  let cleanAccount = "Devan";
  if (displayName && displayName !== "Administrator" && displayName.trim().length > 0) {
    cleanAccount = displayName.trim();
  }

  const uri = generateURI({
    secret,
    label: cleanAccount,
    issuer: issuerName,
  });

  const qrCodeUrl = await QRCode.toDataURL(uri, {
    width: 240,
    margin: 2,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });

  return { secret, qrCodeUrl, uri };
}

/**
 * Memvalidasi kode OTP 6 digit terhadap secret TOTP.
 */
export function verifyTwoFactorCode(secret: string, token: string): boolean {
  try {
    const cleaned = token.replace(/\s+/g, "").trim();
    if (cleaned.length !== 6) return false;
    const result = verifySync({ secret, token: cleaned });
    return Boolean(result && result.valid);
  } catch {
    return false;
  }
}

/**
 * Menerbitkan tiket tantangan 2FA berumur pendek (5 menit) setelah password benar.
 */
export async function create2FAChallengeToken(
  userId: number,
  email: string,
  remember: boolean
): Promise<string> {
  return await new SignJWT({
    userId,
    email,
    remember,
    type: "2fa_challenge",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(getSecretKey());
}

/**
 * Memvalidasi tiket tantangan 2FA saat user mengirimkan kode 6 digit.
 */
export async function verify2FAChallengeToken(
  token: string
): Promise<TwoFactorChallengePayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (payload.type !== "2fa_challenge") return null;
    return payload as unknown as TwoFactorChallengePayload;
  } catch {
    return null;
  }
}

"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { createSession } from "@/lib/auth";
import { checkRateLimit, recordFailedAttempt, resetRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { recordAuditLog } from "@/lib/audit-log";
import {
  create2FAChallengeToken,
  verify2FAChallengeToken,
  verifyTwoFactorCode,
} from "@/lib/two-factor";

export async function loginAdminAction(formData: FormData) {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const remember = formData.get("remember") === "on";
  const turnstileToken =
    (formData.get("cf-turnstile-response") as string) ||
    (formData.get("turnstileToken") as string);

  if (!email || !password) {
    return { success: false, error: "Email dan kata sandi wajib diisi." };
  }

  // Ambil Client IP dan User-Agent untuk audit & pembatasan
  const headerStore = await headers();
  const clientIp = getClientIp(headerStore);
  const userAgent = headerStore.get("user-agent") || "Unknown";

  // 1. Validasi Keamanan CAPTCHA Cloudflare Turnstile
  const captchaCheck = await verifyTurnstileToken(turnstileToken, clientIp);
  if (!captchaCheck.success) {
    await recordAuditLog({
      action: "LOGIN_FAILED",
      email,
      ipAddress: clientIp,
      userAgent,
      details: "Turnstile CAPTCHA verification failed",
    });
    return {
      success: false,
      error: captchaCheck.error || "Verifikasi CAPTCHA belum selesai atau gagal.",
    };
  }

  // 2. Rate Limiting (5 percobaan per 15 menit per IP + email)
  const rateLimitKey = `login:${clientIp}:${email}`;

  const rateCheck = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
  if (!rateCheck.allowed) {
    const minutesLeft = Math.ceil(rateCheck.retryAfterSeconds / 60);
    await recordAuditLog({
      action: "LOGIN_FAILED",
      email,
      ipAddress: clientIp,
      userAgent,
      details: `Rate limit threshold exceeded (${rateCheck.retryAfterSeconds}s remaining)`,
    });
    return {
      success: false,
      error: `Terlalu banyak percobaan gagal. Akses login ditangguhkan sementara selama ${minutesLeft} menit.`,
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Mitigasi timing attack & user enumeration: selalu jalankan bcrypt.compare
    const DUMMY_HASH = "$2a$10$w8.1Pj.l8.l6L7lDkSg0Q.abcdefghijklmnopqrstuvwxyz123456";
    const passwordHashToCompare = user ? user.password : DUMMY_HASH;
    const isMatch = await bcrypt.compare(password, passwordHashToCompare);

    if (!user || !isMatch || user.role !== "ADMIN") {
      recordFailedAttempt(rateLimitKey);
      const remaining = rateCheck.remainingAttempts - 1;
      const warningText =
        remaining <= 2 && remaining > 0 ? ` (Sisa ${remaining} kesempatan)` : "";

      await recordAuditLog({
        action: "LOGIN_FAILED",
        email,
        userId: user?.id ?? null,
        ipAddress: clientIp,
        userAgent,
        details: !user ? "Account not found" : "Incorrect password or role mismatch",
      });

      return {
        success: false,
        error: `Akses ditolak: Email atau kata sandi tidak sesuai.${warningText}`,
      };
    }

    // 3. Jika pengguna mengaktifkan Two-Factor Authentication (2FA)
    if (user.twoFactorEnabled && user.twoFactorSecret) {
      const challengeToken = await create2FAChallengeToken(
        user.id,
        user.email,
        remember
      );

      return {
        success: true,
        require2FA: true,
        challengeToken,
        email: user.email,
      };
    }

    // Reset rate limit counter on success
    resetRateLimit(rateLimitKey);

    await createSession(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        tokenVersion: user.tokenVersion ?? 1,
      },
      remember
    );

    await recordAuditLog({
      action: "LOGIN_SUCCESS",
      email: user.email,
      userId: user.id,
      ipAddress: clientIp,
      userAgent,
      details: `Authentication successful (remember: ${remember})`,
    });

    return { success: true, require2FA: false };
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      error: "Terjadi kesalahan sistem saat memproses login. Silakan coba lagi.",
    };
  }
}

/**
 * Memvalidasi kode 2FA (TOTP 6-digit) dan menerbitkan tiket sesi login akhir.
 */
export async function verify2FALoginAction(challengeToken: string, code: string) {
  const headerStore = await headers();
  const clientIp = getClientIp(headerStore);
  const userAgent = headerStore.get("user-agent") || "Unknown";

  const challenge = await verify2FAChallengeToken(challengeToken);
  if (!challenge) {
    return {
      success: false,
      error: "Sesi verifikasi 2FA telah kedaluwarsa. Silakan ulangi proses login dari awal.",
    };
  }

  // Rate Limiting 2FA: Maksimal 5 percobaan kode per 5 menit per akun/IP
  const twoFactorRateKey = `2fa:${clientIp}:${challenge.userId}`;
  const rateCheck = checkRateLimit(twoFactorRateKey, 5, 5 * 60 * 1000);
  if (!rateCheck.allowed) {
    const minutesLeft = Math.ceil(rateCheck.retryAfterSeconds / 60);
    return {
      success: false,
      error: `Terlalu banyak percobaan kode 2FA yang salah. Silakan coba lagi dalam ${minutesLeft} menit.`,
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: challenge.userId },
    });

    if (!user || !user.twoFactorSecret || !user.twoFactorEnabled) {
      return {
        success: false,
        error: "Konfigurasi 2FA akun tidak valid.",
      };
    }

    const isValid = verifyTwoFactorCode(user.twoFactorSecret, code);

    if (!isValid) {
      recordFailedAttempt(twoFactorRateKey);
      await recordAuditLog({
        action: "LOGIN_FAILED",
        email: user.email,
        userId: user.id,
        ipAddress: clientIp,
        userAgent,
        details: "Invalid 2FA TOTP code submitted",
      });

      const remaining = rateCheck.remainingAttempts - 1;
      const warningText = remaining > 0 ? ` (Sisa ${remaining} kesempatan)` : "";
      return {
        success: false,
        error: `Kode autentikasi 2FA salah. Periksa aplikasi Authenticator Anda dan coba lagi.${warningText}`,
      };
    }

    // Reset rate limit key
    resetRateLimit(twoFactorRateKey);
    const rateLimitKey = `login:${clientIp}:${user.email}`;
    resetRateLimit(rateLimitKey);

    await createSession(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        tokenVersion: user.tokenVersion ?? 1,
      },
      challenge.remember
    );

    await recordAuditLog({
      action: "LOGIN_SUCCESS",
      email: user.email,
      userId: user.id,
      ipAddress: clientIp,
      userAgent,
      details: "Two-Factor Authentication (2FA) verification succeeded",
    });

    return { success: true };
  } catch (error) {
    console.error("2FA Verification error:", error);
    return {
      success: false,
      error: "Terjadi kesalahan sistem saat memverifikasi 2FA.",
    };
  }
}

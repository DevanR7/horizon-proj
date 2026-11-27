"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { createSession } from "@/lib/auth";
import { checkRateLimit, recordFailedAttempt, resetRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { recordAuditLog } from "@/lib/audit-log";
import { maskEmail } from "@/lib/utils";
import {
  TWO_FACTOR_CHALLENGE_COOKIE,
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

  // 2. Rate Limiting Ganda: per IP+email (5/15m) & per akun murni (10/15m, tahan spoofing IP)
  const rateLimitKey = `login:${clientIp}:${email}`;
  const accountRateKey = `login_account:${email}`;

  const rateCheck = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
  const accountRateCheck = checkRateLimit(accountRateKey, 10, 15 * 60 * 1000);

  if (!rateCheck.allowed || !accountRateCheck.allowed) {
    const retrySeconds = Math.max(
      rateCheck.retryAfterSeconds,
      accountRateCheck.retryAfterSeconds
    );
    const minutesLeft = Math.ceil(retrySeconds / 60);
    await recordAuditLog({
      action: "LOGIN_FAILED",
      email,
      ipAddress: clientIp,
      userAgent,
      details: `Rate limit threshold exceeded (${retrySeconds}s remaining)`,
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
      recordFailedAttempt(accountRateKey);
      const remaining = Math.min(
        rateCheck.remainingAttempts - 1,
        accountRateCheck.remainingAttempts - 1
      );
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

    // 3. Jika pengguna mengaktifkan Two-Factor Authentication (2FA), simpan challenge di httpOnly cookie
    if (user.twoFactorEnabled && user.twoFactorSecret) {
      const challengeToken = await create2FAChallengeToken(
        user.id,
        user.email,
        remember,
        user.tokenVersion ?? 1
      );

      const cookieStore = await cookies();
      cookieStore.set(TWO_FACTOR_CHALLENGE_COOKIE, challengeToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 5,
      });

      return {
        success: true,
        require2FA: true,
        email: maskEmail(user.email),
      };
    }

    // Reset rate limit counter on success
    resetRateLimit(rateLimitKey);
    resetRateLimit(accountRateKey);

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
 * Menghapus tiket tantangan 2FA sementara jika pengguna membatalkan langkah 2FA.
 */
export async function cancel2FAChallengeAction() {
  const cookieStore = await cookies();
  cookieStore.delete(TWO_FACTOR_CHALLENGE_COOKIE);
  return { success: true };
}

/**
 * Memvalidasi kode 2FA (TOTP 6-digit) menggunakan httpOnly challenge cookie dan menerbitkan tiket sesi login akhir.
 */
export async function verify2FALoginAction(code: string) {
  const headerStore = await headers();
  const clientIp = getClientIp(headerStore);
  const userAgent = headerStore.get("user-agent") || "Unknown";

  const cookieStore = await cookies();
  const challengeToken = cookieStore.get(TWO_FACTOR_CHALLENGE_COOKIE)?.value;
  const challenge = await verify2FAChallengeToken(challengeToken);
  if (!challenge) {
    cookieStore.delete(TWO_FACTOR_CHALLENGE_COOKIE);
    return {
      success: false,
      error: "Sesi verifikasi 2FA telah kedaluwarsa. Silakan ulangi proses login dari awal.",
    };
  }

  // Rate Limiting 2FA Ganda: per IP+akun DAN per akun murni (maksimal 5 percobaan per 5 menit)
  const twoFactorRateKey = `2fa:${clientIp}:${challenge.userId}`;
  const twoFactorAccountKey = `2fa_account:${challenge.userId}`;
  const rateCheck = checkRateLimit(twoFactorRateKey, 5, 5 * 60 * 1000);
  const accountRateCheck = checkRateLimit(twoFactorAccountKey, 5, 5 * 60 * 1000);

  if (!rateCheck.allowed || !accountRateCheck.allowed) {
    cookieStore.delete(TWO_FACTOR_CHALLENGE_COOKIE);
    const retrySeconds = Math.max(
      rateCheck.retryAfterSeconds,
      accountRateCheck.retryAfterSeconds
    );
    const minutesLeft = Math.ceil(retrySeconds / 60);
    return {
      success: false,
      error: `Terlalu banyak percobaan kode 2FA yang salah. Silakan ulangi login dalam ${minutesLeft} menit.`,
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: challenge.userId },
    });

    if (
      !user ||
      user.role !== "ADMIN" ||
      !user.twoFactorSecret ||
      !user.twoFactorEnabled ||
      (user.tokenVersion ?? 1) !== challenge.tokenVersion
    ) {
      cookieStore.delete(TWO_FACTOR_CHALLENGE_COOKIE);
      return {
        success: false,
        error: "Konfigurasi atau sesi tantangan 2FA tidak lagi valid. Silakan login ulang.",
      };
    }

    const isValid = verifyTwoFactorCode(user.twoFactorSecret, code);

    if (!isValid) {
      recordFailedAttempt(twoFactorRateKey, 5 * 60 * 1000);
      recordFailedAttempt(twoFactorAccountKey, 5 * 60 * 1000);
      await recordAuditLog({
        action: "LOGIN_FAILED",
        email: user.email,
        userId: user.id,
        ipAddress: clientIp,
        userAgent,
        details: "Invalid 2FA TOTP code submitted",
      });

      const remaining = Math.min(
        rateCheck.remainingAttempts - 1,
        accountRateCheck.remainingAttempts - 1
      );
      if (remaining <= 0) {
        cookieStore.delete(TWO_FACTOR_CHALLENGE_COOKIE);
      }
      const warningText = remaining > 0 ? ` (Sisa ${remaining} kesempatan)` : "";
      return {
        success: false,
        error: `Kode autentikasi 2FA salah. Periksa aplikasi Authenticator Anda dan coba lagi.${warningText}`,
      };
    }

    // Hapus tiket tantangan sekali pakai & reset rate limit
    cookieStore.delete(TWO_FACTOR_CHALLENGE_COOKIE);
    resetRateLimit(twoFactorRateKey);
    resetRateLimit(twoFactorAccountKey);
    resetRateLimit(`login:${clientIp}:${user.email}`);
    resetRateLimit(`login_account:${user.email}`);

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

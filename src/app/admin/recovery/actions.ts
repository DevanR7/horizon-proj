"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { headers } from "next/headers";
import { recordAuditLog } from "@/lib/audit-log";
import { checkRateLimit, recordFailedAttempt, resetRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";

/**
 * Eksekusi Pemulihan Kata Sandi Menggunakan Recovery Key.
 */
export async function executeEmergencyRecoveryAction(formData: FormData) {
  const isRecoveryEnabled =
    process.env.ADMIN_RECOVERY_ENABLED === "true" ||
    process.env.ENABLE_ADMIN_RECOVERY === "true";

  if (!isRecoveryEnabled) {
    return {
      success: false,
      error: "Fitur pemulihan darurat sedang dinonaktifkan oleh administrator.",
    };
  }

  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const recoveryKey = (formData.get("recoveryKey") as string)?.trim();
  const newPassword = (formData.get("newPassword") as string)?.trim();
  const confirmPassword = (formData.get("confirmPassword") as string)?.trim();
  const reset2FA = formData.get("reset2FA") === "on";
  const turnstileToken =
    (formData.get("cf-turnstile-response") as string) ||
    (formData.get("turnstileToken") as string);

  if (!email || !recoveryKey || !newPassword || !confirmPassword) {
    return { success: false, error: "Semua kolom wajib diisi." };
  }

  if (newPassword.length < 8) {
    return {
      success: false,
      error: "Kata sandi baru minimal harus 8 karakter.",
    };
  }

  if (newPassword !== confirmPassword) {
    return { success: false, error: "Konfirmasi kata sandi baru tidak cocok." };
  }

  const headerStore = await headers();
  const clientIp = getClientIp(headerStore);
  const userAgent = headerStore.get("user-agent") || "Unknown";

  // 1. Verifikasi CAPTCHA Cloudflare Turnstile
  const captchaCheck = await verifyTurnstileToken(turnstileToken, clientIp);
  if (!captchaCheck.success) {
    return {
      success: false,
      error: captchaCheck.error || "Verifikasi CAPTCHA keamanan gagal.",
    };
  }

  // 2. Rate Limiting Berlapis: per IP+email, per email murni, dan global (tahan terhadap pemalsuan IP)
  const rateLimitKey = `recovery:${clientIp}:${email}`;
  const accountRateKey = `recovery_account:${email}`;
  const globalRateKey = "recovery_global";

  const rateCheck = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
  const accountRateCheck = checkRateLimit(accountRateKey, 5, 15 * 60 * 1000);
  const globalRateCheck = checkRateLimit(globalRateKey, 10, 15 * 60 * 1000);

  if (!rateCheck.allowed || !accountRateCheck.allowed || !globalRateCheck.allowed) {
    const retrySeconds = Math.max(
      rateCheck.retryAfterSeconds,
      accountRateCheck.retryAfterSeconds,
      globalRateCheck.retryAfterSeconds
    );
    const minutesLeft = Math.ceil(retrySeconds / 60);
    return {
      success: false,
      error: `Terlalu banyak percobaan gagal. Akses pemulihan ditangguhkan sementara selama ${minutesLeft} menit.`,
    };
  }

  // 3. Verifikasi Recovery Key dengan Constant-Time Comparison & Blokir Kunci Placeholder/Contoh
  const configuredMasterKey = process.env.RECOVERY_MASTER_KEY;
  if (!configuredMasterKey || configuredMasterKey.trim().length === 0) {
    console.error("[Recovery Alert] RECOVERY_MASTER_KEY is not defined in environment variables!");
    return {
      success: false,
      error: "Fitur pemulihan darurat sedang tidak aktif (kunci master belum dikonfigurasi di server).",
    };
  }

  const normalize = (k: string) => k.replace(/[\s-]/g, "").toUpperCase();
  const userKeyNorm = normalize(recoveryKey);
  const masterKeyNorm = normalize(configuredMasterKey);

  const FORBIDDEN_EXAMPLE_KEYS = new Set([
    "HZRECXXX",
    "HZRECXXXXXXXXXXXXXXXX",
    "HZREC7892A8K4M2P9W5Q1",
    "YOURRECOVERYMASTERKEY",
  ]);

  if (masterKeyNorm.length < 16 || FORBIDDEN_EXAMPLE_KEYS.has(masterKeyNorm)) {
    console.error(
      "[Recovery Security] RECOVERY_MASTER_KEY menggunakan nilai contoh/placeholder atau terlalu pendek!"
    );
    return {
      success: false,
      error:
        "Fitur pemulihan darurat dikunci karena RECOVERY_MASTER_KEY di server masih menggunakan nilai contoh. Harap perbarui .env.",
    };
  }

  // Mencegah timing attack dengan crypto.timingSafeEqual
  const userBuffer = Buffer.from(userKeyNorm, "utf-8");
  const masterBuffer = Buffer.from(masterKeyNorm, "utf-8");
  const isMatch =
    userBuffer.length === masterBuffer.length &&
    crypto.timingSafeEqual(userBuffer, masterBuffer);

  if (!isMatch) {
    recordFailedAttempt(rateLimitKey);
    recordFailedAttempt(accountRateKey);
    recordFailedAttempt(globalRateKey);
    await recordAuditLog({
      action: "LOGIN_FAILED",
      email,
      ipAddress: clientIp,
      userAgent,
      details: "Percobaan pemulihan: Recovery Key tidak valid",
    });

    const remaining = Math.min(
      rateCheck.remainingAttempts - 1,
      accountRateCheck.remainingAttempts - 1
    );
    const warning = remaining > 0 ? ` (Sisa ${remaining} kesempatan)` : "";
    return {
      success: false,
      error: `Recovery Key yang Anda masukkan tidak sesuai.${warning}`,
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || user.role !== "ADMIN") {
      recordFailedAttempt(rateLimitKey);
      recordFailedAttempt(accountRateKey);
      recordFailedAttempt(globalRateKey);
      await recordAuditLog({
        action: "LOGIN_FAILED",
        email,
        ipAddress: clientIp,
        userAgent,
        details: "Percobaan pemulihan: Akun administrator tidak terdaftar",
      });
      return {
        success: false,
        error: "Akun administrator dengan email tersebut tidak terdaftar di sistem.",
      };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password dan naikkan tokenVersion untuk membatalkan semua sesi aktif
    const updatePayload: any = {
      password: hashedPassword,
      tokenVersion: { increment: 1 },
    };

    // Reset 2FA jika dicentang oleh admin
    if (reset2FA) {
      updatePayload.twoFactorEnabled = false;
      updatePayload.twoFactorSecret = null;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: updatePayload,
    });

    resetRateLimit(rateLimitKey);
    resetRateLimit(accountRateKey);
    resetRateLimit(globalRateKey);

    await recordAuditLog({
      action: "PASSWORD_CHANGE",
      email: user.email,
      userId: user.id,
      ipAddress: clientIp,
      userAgent,
      details: `Kata sandi diatur ulang via Recovery Key (2FA Reset: ${reset2FA})`,
    });

    return {
      success: true,
      twoFactorReset: reset2FA,
    };
  } catch (error) {
    console.error("Recovery execution error:", error);
    return {
      success: false,
      error: "Terjadi gangguan sistem saat memperbarui kata sandi. Silakan coba lagi.",
    };
  }
}

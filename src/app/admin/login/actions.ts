"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { createSession } from "@/lib/auth";
import { checkRateLimit, recordFailedAttempt, resetRateLimit } from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";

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

  // Ambil Client IP
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  const clientIp = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

  // 1. Validasi Keamanan CAPTCHA Cloudflare Turnstile
  const captchaCheck = await verifyTurnstileToken(turnstileToken, clientIp);
  if (!captchaCheck.success) {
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

    if (!user || !isMatch) {
      recordFailedAttempt(rateLimitKey);
      const remaining = rateCheck.remainingAttempts - 1;
      const warningText =
        remaining <= 2 && remaining > 0 ? ` (Sisa ${remaining} kesempatan)` : "";
      return {
        success: false,
        error: `Akses ditolak: Email atau kata sandi tidak sesuai.${warningText}`,
      };
    }

    // Reset rate limit counter on success
    resetRateLimit(rateLimitKey);

    await createSession(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      remember
    );

    return { success: true };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, error: "Terjadi kesalahan sistem saat memproses login. Silakan coba lagi." };
  }
}

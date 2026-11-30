"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/auth";
import {
  consumeRateLimit,
  acquireInFlightLock,
  releaseInFlightLock,
  isDuplicatePayload,
  getClientIp,
} from "@/lib/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { notifyNewContactMessage } from "@/lib/notifications";

// Daftar domain email sementara (disposable/fake email) yang sering digunakan bot/spammer
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "sharklasers.com",
  "yopmail.com",
  "dispostable.com",
  "trashmail.com",
  "getnada.com",
  "inboxkitten.com",
  "throwawaymail.com",
  "fakeinbox.com",
  "temp-mail.org",
  "temp-mail.io",
  "mohmal.com",
]);

/**
 * Membersihkan tag HTML/Script untuk mencegah XSS & code injection murni
 */
function stripHtmlTags(str: string): string {
  return str.replace(/<[^>]*>/g, "").trim();
}

/**
 * Normalisasi email untuk rate limiting (menghilangkan alias plus Gmail/Outlook, misal: user+1@gmail.com -> user@gmail.com)
 */
function normalizeEmailForRateLimit(emailStr: string): string {
  const parts = emailStr.toLowerCase().split("@");
  if (parts.length !== 2) return emailStr.toLowerCase();
  const [localPart, domain] = parts;
  const cleanLocal = localPart.split("+")[0];
  return `${cleanLocal}@${domain}`;
}

export type SendMessageInput =
  | FormData
  | {
      name: string;
      email: string;
      subject?: string | null;
      message: string;
      honeypot?: string;
      formLoadedAt?: number;
      turnstileToken?: string;
    };

export async function sendMessageAction(data: SendMessageInput) {
  let name = "";
  let email = "";
  let subject: string | null = null;
  let message = "";
  let honeypot = "";
  let formLoadedAt = 0;
  let turnstileToken = "";

  if (data instanceof FormData) {
    name = (data.get("name") as string)?.trim() || "";
    email = (data.get("email") as string)?.trim() || "";
    subject = (data.get("subject") as string)?.trim() || null;
    message = (data.get("message") as string)?.trim() || "";
    honeypot =
      (data.get("website_hp") as string)?.trim() ||
      (data.get("honeypot") as string)?.trim() ||
      "";
    formLoadedAt = Number(data.get("form_loaded_at") || 0);
    turnstileToken =
      (data.get("cf-turnstile-response") as string) ||
      (data.get("turnstileToken") as string) ||
      "";
  } else {
    name = data.name?.trim() || "";
    email = data.email?.trim() || "";
    subject = data.subject?.trim() || null;
    message = data.message?.trim() || "";
    honeypot = data.honeypot?.trim() || "";
    formLoadedAt = Number(data.formLoadedAt || 0);
    turnstileToken = data.turnstileToken?.trim() || "";
  }

  // Ekstraksi Client IP untuk proteksi Rate Limiting & Audit Anomali
  let clientIp = "127.0.0.1";
  try {
    const headerStore = await headers();
    clientIp = getClientIp(headerStore);
  } catch {
    // Abaikan jika dieksekusi di luar konteks request Next.js
  }

  // 1. In-Flight Mutex Concurrency Lock:
  // Mencegah request ganda/paralel dieksekusi bersamaan pada milidetik yang sama
  const inFlightKey = `flight_${clientIp}_${(email || "anon").toLowerCase()}`;
  if (!acquireInFlightLock(inFlightKey)) {
    console.warn(`[AntiSpam] Concurrent in-flight request blocked for key: ${inFlightKey}`);
    return {
      success: false,
      error: "Permintaan pengiriman sebelumnya sedang diproses. Mohon tunggu sesaat sebelum mencoba kembali.",
    };
  }

  try {
    // 2. Honeypot Trap: Bot otomatis biasanya mengisi semua input di form
  if (honeypot && honeypot.length > 0) {
    console.warn(`[AntiSpam] Honeypot triggered from IP: ${clientIp}`);
    // Silent drop: Return success true agar bot scraper tidak mengubah taktiknya
    return { success: true };
  }

  // 2. Timing Check: Manusia butuh waktu > 2 detik untuk membaca & mengetik form
  if (formLoadedAt > 0) {
    const elapsedMs = Date.now() - formLoadedAt;
    if (elapsedMs < 2000) {
      console.warn(`[AntiSpam] Sub-second submission (${elapsedMs}ms) from IP: ${clientIp}`);
      return { success: true }; // Silent drop bot instan
    }
  }

  // 3. CRLF Injection Guard: Cegah karakter newline pada field single-line
  if (/[\r\n]/.test(name) || /[\r\n]/.test(email) || /[\r\n]/.test(subject || "")) {
    console.warn(`[AntiSpam] CRLF injection attempt from IP: ${clientIp}`);
    return { success: false, error: "Input mengandung karakter baris baru yang tidak diperbolehkan." };
  }

  // 5. Payload Deduplication Guard: Mencegah spam pesan identik dalam interval 30 detik
  const payloadFingerprint = `${clientIp}:${(email || "").toLowerCase()}:${message.slice(0, 80)}`;
  if (isDuplicatePayload(payloadFingerprint, 30 * 1000)) {
    console.warn(`[AntiSpam] Duplicate message payload suppressed from IP: ${clientIp}`);
    return { success: true }; // Silent drop duplicate identical requests
  }

  // 6. Atomic IP Rate Limiting: Maksimal 5 pesan per 10 menit per IP (Check & Consume Atomik)
  const ipRateKey = `msg_ip_${clientIp}`;
  const ipLimit = consumeRateLimit(ipRateKey, 5, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return {
      success: false,
      error: `Terlalu banyak permintaan pengiriman pesan dari perangkat Anda. Silakan coba kembali dalam ${Math.ceil(
        ipLimit.retryAfterSeconds / 60
      )} menit.`,
    };
  }

  // 7. Atomic Email Rate Limiting (dengan Normalisasi Alias Plus)
  if (email) {
    const normalizedEmail = normalizeEmailForRateLimit(email);
    const emailRateKey = `msg_email_${normalizedEmail}`;
    const emailLimit = consumeRateLimit(emailRateKey, 3, 15 * 60 * 1000);
    if (!emailLimit.allowed) {
      return {
        success: false,
        error: `Alamat email ini baru saja mengirimkan beberapa pesan. Silakan tunggu ${Math.ceil(
          emailLimit.retryAfterSeconds / 60
        )} menit sebelum mengirim lagi.`,
      };
    }
  }

  // 6. Cloudflare Turnstile CAPTCHA (Wajib diverifikasi pada sisi server agar tidak dapat dilewati bot)
  const captchaCheck = await verifyTurnstileToken(turnstileToken, clientIp);
  if (!captchaCheck.success) {
    return {
      success: false,
      error:
        captchaCheck.error ||
        "Verifikasi keamanan CAPTCHA belum selesai atau gagal. Silakan coba lagi.",
    };
  }

  // 7. Validasi Kolom Wajib Dasar
  if (!name || !email || !message || !subject) {
    return { success: false, error: "Nama, email, subjek, dan pesan wajib diisi." };
  }

  // 8. Validasi & Pembatasan Nama (Karakter, Kata, & URL Check)
  if (name.length < 2 || name.length > 60) {
    return { success: false, error: "Nama pengirim harus antara 2 hingga 60 karakter." };
  }

  const nameWords = name.trim().split(/\s+/).filter(Boolean);
  if (nameWords.length > 6) {
    return { success: false, error: "Nama pengirim terlalu panjang (maksimal 6 kata)." };
  }

  // Bot promo sering menyisipkan URL/email/simbol di kolom nama
  if (/https?:\/\/|www\.|\.(?:com|net|org|xyz|io|site|top|ru|cn)\b|@|[<>{}$]/i.test(name)) {
    console.warn(`[AntiSpam] Prohibited URL/Email pattern in Name field from IP: ${clientIp}`);
    return { success: true }; // Silent drop bot iklan/promo
  }

  // 9. Validasi Email Lengkap (RFC Compliance, Domain, & Disposable Check)
  if (email.length > 100) {
    return { success: false, error: "Alamat email terlalu panjang (maksimal 100 karakter)." };
  }

  const strictEmailRegex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!strictEmailRegex.test(email)) {
    return { success: false, error: "Format alamat email tidak valid (contoh: nama@domain.com)." };
  }

  const emailDomain = email.split("@")[1]?.toLowerCase();
  if (!emailDomain || !emailDomain.includes(".")) {
    return { success: false, error: "Domain email tidak valid." };
  }

  const tld = emailDomain.split(".").pop();
  if (!tld || tld.length < 2) {
    return { success: false, error: "Ekstensi domain email tidak valid." };
  }

  if (DISPOSABLE_EMAIL_DOMAINS.has(emailDomain)) {
    console.warn(`[AntiSpam] Disposable email domain blocked (${emailDomain}) from IP: ${clientIp}`);
    return { success: true }; // Silent drop temporary email bots
  }

  // 10. Validasi & Pembatasan Subjek (Karakter, Kata, & URL Check)
  if (subject) {
    if (subject.length > 120) {
      return { success: false, error: "Subjek pesan terlalu panjang (maksimal 120 karakter)." };
    }

    const subjectWords = subject.trim().split(/\s+/).filter(Boolean);
    if (subjectWords.length > 15) {
      return { success: false, error: "Subjek terlalu panjang (maksimal 15 kata)." };
    }

    if (/https?:\/\/|www\.|\.(?:com|net|org|xyz|io|site|top)\b|[<>]/i.test(subject)) {
      console.warn(`[AntiSpam] Prohibited URL pattern in Subject field from IP: ${clientIp}`);
      return { success: true }; // Silent drop
    }
  }

  // 11. Validasi & Pembatasan Pesan (Karakter, Kata, Anti-Gibberish & URL Guard)
  if (message.length < 15) {
    return { success: false, error: "Pesan terlalu singkat (minimal 15 karakter)." };
  }

  if (message.length > 3000) {
    return { success: false, error: "Pesan melebihi batas maksimal (maksimal 3.000 karakter)." };
  }

  const messageWords = message.trim().split(/\s+/).filter(Boolean);
  if (messageWords.length < 3) {
    return { success: false, error: "Mohon tuliskan pesan lebih terperinci (minimal 3 kata)." };
  }

  if (messageWords.length > 500) {
    return { success: false, error: "Pesan terlalu panjang (maksimal 500 kata)." };
  }

  // Anti-Gibberish / Layout-Break Bomb: Cek apakah ada kata tunggal > 50 karakter tanpa spasi
  const hasGibberishWord = messageWords.some(
    (w) => w.length > 50 && !/^https?:\/\//i.test(w)
  );
  if (hasGibberishWord) {
    console.warn(`[AntiSpam] Long gibberish word detected from IP: ${clientIp}`);
    return { success: false, error: "Pesan mengandung kata yang tidak wajar (melebihi 50 karakter tanpa spasi)." };
  }

  // Excessive Links Guard: Maksimal 2 URL dalam pesan
  const urlMatches = message.match(/https?:\/\//gi);
  if (urlMatches && urlMatches.length > 2) {
    console.warn(`[AntiSpam] Excessive URLs (${urlMatches.length}) from IP: ${clientIp}`);
    return { success: true }; // Silent drop pesan promosi/phishing massal
  }

  // 12. Sanitasi HTML / Script Stripping (Anti-XSS Murni ke DB)
  const cleanName = stripHtmlTags(name);
  const cleanSubject = subject ? stripHtmlTags(subject) : null;
  const cleanMessage = stripHtmlTags(message);

  if (!cleanName || !cleanMessage) {
    return { success: false, error: "Nama dan pesan wajib mengandung teks yang valid." };
  }

  const savedMessage = await prisma.message.create({
    data: {
      name: cleanName,
      email,
      subject: cleanSubject,
      message: cleanMessage,
    },
  });

  await notifyNewContactMessage({
    id: savedMessage.id,
    name: cleanName,
    email,
    subject: cleanSubject,
    message: cleanMessage,
    createdAt: savedMessage.createdAt,
  }).catch((err) => {
    console.warn("[ContactAction] Real-time notification failed non-fatally:", err);
  });

  safeRevalidate(["/admin/messages", "/admin"]);
  return { success: true };
} catch (error: any) {
  console.error("Send message error:", error);
  return { success: false, error: "Gagal mengirim pesan. Silakan coba beberapa saat lagi." };
} finally {
  // Selalu lepaskan lock in-flight agar request selanjutnya dapat diproses
  releaseInFlightLock(inFlightKey);
}
}

export async function markAsReadAction(id: number, isRead: boolean) {
  try {
    await requireAdmin();
    await prisma.message.update({
      where: { id },
      data: { isRead },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Mark read error:", error);
    return { success: false, error: "Gagal memperbarui status: " + error.message };
  }
}

export async function deleteMessageAction(id: number) {
  try {
    await requireAdmin();
    await prisma.message.delete({
      where: { id },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete message error:", error);
    return { success: false, error: "Gagal menghapus pesan: " + error.message };
  }
}

export async function markAllAsReadAction() {
  try {
    await requireAdmin();
    await prisma.message.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Mark all as read error:", error);
    return { success: false, error: "Gagal menandai semua pesan: " + error.message };
  }
}

export async function deleteMultipleMessagesAction(ids: number[]) {
  if (!ids || ids.length === 0) return { success: true };
  try {
    await requireAdmin();
    await prisma.message.deleteMany({
      where: { id: { in: ids } },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete multiple messages error:", error);
    return { success: false, error: "Gagal menghapus pesan: " + error.message };
  }
}

export async function markMultipleAsReadAction(ids: number[]) {
  if (!ids || ids.length === 0) return { success: true };
  try {
    await requireAdmin();
    await prisma.message.updateMany({
      where: { id: { in: ids } },
      data: { isRead: true },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Mark multiple as read error:", error);
    return { success: false, error: "Gagal memperbarui status pesan: " + error.message };
  }
}

export async function markMultipleAsUnreadAction(ids: number[]) {
  if (!ids || ids.length === 0) return { success: true };
  try {
    await requireAdmin();
    await prisma.message.updateMany({
      where: { id: { in: ids } },
      data: { isRead: false },
    });

    safeRevalidate(["/admin/messages", "/admin"]);
    return { success: true };
  } catch (error: any) {
    console.error("Mark multiple as unread error:", error);
    return { success: false, error: "Gagal memperbarui status pesan: " + error.message };
  }
}

function safeRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // ignore outside request context
    }
  }
}


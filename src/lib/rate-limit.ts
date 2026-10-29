interface RateLimitRecord {
  count: number;
  resetAt: number;
}

// In-memory sliding window store
const rateLimitStore = new Map<string, RateLimitRecord>();

// Periodic cleanup every 5 minutes
if (typeof setInterval !== "undefined") {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      if (now > record.resetAt) {
        rateLimitStore.delete(key);
      }
    }
    for (const [key, expiresAt] of recentPayloadStore.entries()) {
      if (now > expiresAt) {
        recentPayloadStore.delete(key);
      }
    }
  }, 5 * 60 * 1000);

  // Allow Node process to exit cleanly if this timer is active
  if (timer.unref) {
    timer.unref();
  }
}

/**
 * Ekstraksi Client IP address secara aman dan akurat dengan prioritas header proxy tepercaya.
 */
export function getClientIp(headerStore: Headers | { get(name: string): string | null }): string {
  const cfConnectingIp = headerStore.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();

  const realIp = headerStore.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwardedFor = headerStore.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return "127.0.0.1";
}

/**
 * Check if a key (e.g. client IP or account identifier) has exceeded the max attempt threshold.
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000
): { allowed: boolean; remainingAttempts: number; retryAfterSeconds: number } {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetAt) {
    return {
      allowed: true,
      remainingAttempts: maxAttempts,
      retryAfterSeconds: 0,
    };
  }

  if (record.count >= maxAttempts) {
    const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    remainingAttempts: maxAttempts - record.count,
    retryAfterSeconds: 0,
  };
}

/**
 * Atomic Check-and-Consume:
 * Memeriksa kuota rate-limit dan langsung menaikkan (consume) counter secara atomik.
 * Mencegah Race Condition (TOCTOU) saat beberapa request paralel masuk bersamaan.
 */
export function consumeRateLimit(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000
): { allowed: boolean; remainingAttempts: number; retryAfterSeconds: number } {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      allowed: true,
      remainingAttempts: maxAttempts - 1,
      retryAfterSeconds: 0,
    };
  }

  if (record.count >= maxAttempts) {
    const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds,
    };
  }

  record.count += 1;
  return {
    allowed: true,
    remainingAttempts: maxAttempts - record.count,
    retryAfterSeconds: 0,
  };
}

// In-Flight Request Mutex: Mengunci request yang sedang aktif diproses
const inFlightRequests = new Set<string>();

/**
 * Coba mengunci pemrosesan request untuk key tertentu (IP atau Email).
 * Mengembalikan true jika berhasil mengunci, false jika sedang ada request aktif berjalan.
 */
export function acquireInFlightLock(key: string): boolean {
  if (inFlightRequests.has(key)) {
    return false;
  }
  inFlightRequests.add(key);
  return true;
}

/**
 * Melepaskan kunci request in-flight setelah selesai.
 */
export function releaseInFlightLock(key: string): void {
  inFlightRequests.delete(key);
}

// Cache Deduplikasi Payload Terakhir (Mencegah spam duplicate identik dalam hitungan detik)
const recentPayloadStore = new Map<string, number>();

/**
 * Cek apakah payload identik dari IP/pengirim yang sama baru saja dikirim dalam cooldown period.
 */
export function isDuplicatePayload(fingerprint: string, cooldownMs: number = 30 * 1000): boolean {
  const now = Date.now();
  const expiresAt = recentPayloadStore.get(fingerprint);
  if (expiresAt && now < expiresAt) {
    return true;
  }
  recentPayloadStore.set(fingerprint, now + cooldownMs);
  return false;
}

/**
 * Increment failure/attempt counter for a specific rate-limit key.
 */
export function recordFailedAttempt(
  key: string,
  windowMs: number = 15 * 60 * 1000
): void {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });
  } else {
    record.count += 1;
  }
}

/**
 * Alias for general request rate limiting attempts.
 */
export const recordAttempt = recordFailedAttempt;

/**
 * Reset failure counter upon successful authentication.
 */
export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

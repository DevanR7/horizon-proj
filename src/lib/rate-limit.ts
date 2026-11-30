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

function sanitizeIpCandidate(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 45) return null;
  // Izinkan format IPv4, IPv6, dan IPv4-mapped IPv6 standar
  if (!/^[0-9a-fA-F:.]+$/.test(trimmed)) return null;
  return trimmed;
}

/**
 * Ekstraksi Client IP address secara aman.
 * Header proxy hanya dipercaya apabila variabel lingkungan topologi proxy terkait diaktifkan secara eksplisit,
 * sehingga klien tidak dapat memalsukan CF-Ray, X-Vercel-Forwarded-For, X-Real-IP, atau X-Forwarded-For.
 */
export function getClientIp(headerStore: Headers | { get(name: string): string | null }): string {
  const trustCloudflare = process.env.TRUST_CLOUDFLARE_HEADERS === "true";
  const isVercel = process.env.VERCEL === "1";
  const trustProxy =
    process.env.TRUST_PROXY_HEADERS === "true" || isVercel || trustCloudflare;

  if (trustCloudflare) {
    const cfIp = sanitizeIpCandidate(headerStore.get("cf-connecting-ip"));
    if (cfIp) return cfIp;
  }

  if (isVercel) {
    const vercelIp = sanitizeIpCandidate(
      headerStore.get("x-vercel-forwarded-for")?.split(",")[0]
    );
    if (vercelIp) return vercelIp;
  }

  if (trustProxy) {
    const realIp = sanitizeIpCandidate(headerStore.get("x-real-ip"));
    if (realIp) return realIp;

    const forwardedFor = headerStore.get("x-forwarded-for");
    if (forwardedFor) {
      const hops = forwardedFor
        .split(",")
        .map((item) => sanitizeIpCandidate(item))
        .filter((item): item is string => Boolean(item));
      // Ambil hop terakhir yang ditambahkan oleh reverse proxy terdekat agar tidak mudah dipalsukan dari awal daftar
      if (hops.length > 0) {
        return hops[hops.length - 1];
      }
    }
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

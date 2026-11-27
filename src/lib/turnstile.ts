/**
 * Utilitas Verifikasi Server-side untuk Cloudflare Turnstile CAPTCHA.
 * Dokumentasi: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */

interface TurnstileServerResponse {
  success: boolean;
  "error-codes"?: string[];
  challenge_ts?: string;
  hostname?: string;
  action?: string;
  cdata?: string;
}

const CLOUDFLARE_DEV_TEST_SECRET = "1x0000000000000000000000000000000AA";

function isCloudflareDummyKey(key: string): boolean {
  return (
    key.startsWith("1x0000") ||
    key.startsWith("2x0000") ||
    key.startsWith("3x0000")
  );
}

/**
 * Memvalidasi token Turnstile yang dikirim dari klien.
 * Fail-closed pada lingkungan produksi apabila secret key belum dikonfigurasi atau masih berupa kunci uji.
 *
 * @param token Token respons dari widget Turnstile klien (cf-turnstile-response)
 * @param remoteIp IP address klien (opsional namun direkomendasikan untuk keamanan)
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string
): Promise<{ success: boolean; error?: string }> {
  const configuredSecret = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY?.trim();
  const isProd = process.env.NODE_ENV === "production";

  if (isProd && (!configuredSecret || isCloudflareDummyKey(configuredSecret))) {
    console.error(
      "[Turnstile Security] CLOUDFLARE_TURNSTILE_SECRET_KEY belum dikonfigurasi dengan kunci produksi yang sah!"
    );
    return {
      success: false,
      error:
        "Layanan verifikasi keamanan CAPTCHA belum dikonfigurasi pada server produksi. Hubungi administrator.",
    };
  }

  const secretKey = configuredSecret || CLOUDFLARE_DEV_TEST_SECRET;

  if (!token || token.trim().length === 0) {
    return {
      success: false,
      error: "Verifikasi CAPTCHA belum selesai. Silakan centang atau tunggu verifikasi keamanan.",
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secretKey);
    formData.append("response", token.trim());
    if (remoteIp && remoteIp !== "127.0.0.1" && remoteIp !== "::1") {
      formData.append("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    if (!res.ok) {
      console.error(`[Turnstile] HTTP error ${res.status}: ${res.statusText}`);
      return {
        success: false,
        error: "Gagal memverifikasi keamanan dengan server Cloudflare.",
      };
    }

    const data = (await res.json()) as TurnstileServerResponse;

    if (!data.success) {
      console.warn("[Turnstile] Verification failed with error codes:", data["error-codes"]);
      return {
        success: false,
        error: "Verifikasi CAPTCHA gagal atau token telah kedaluwarsa. Silakan ulangi kembali.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("[Turnstile] Network exception during verification:", error);
    // Jika terjadi kegagalan jaringan saat menghubungi Cloudflare
    return {
      success: false,
      error: "Terjadi gangguan saat memverifikasi keamanan CAPTCHA. Silakan coba beberapa saat lagi.",
    };
  }
}

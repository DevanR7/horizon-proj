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

/**
 * Memvalidasi token Turnstile yang dikirim dari klien.
 *
 * @param token Token respons dari widget Turnstile klien (cf-turnstile-response)
 * @param remoteIp IP address klien (opsional namun direkomendasikan untuk keamanan)
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string
): Promise<{ success: boolean; error?: string }> {
  // Gunakan secret key dari .env atau fallback ke test key resmi Cloudflare (Always Passes)
  const secretKey =
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ||
    "1x0000000000000000000000000000000AA";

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

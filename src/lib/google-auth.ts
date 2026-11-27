/**
 * Utilitas Autentikasi Google OAuth 2.0 (Native Fetch, tanpa dependensi eksternal).
 * Dokumentasi: https://developers.google.com/identity/protocols/oauth2/web-server
 */

export interface GoogleUserInfo {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_ID.trim().length > 0 &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CLIENT_SECRET.trim().length > 0
  );
}

export function getGoogleOAuthRedirectUri(origin: string): string {
  // Gunakan NEXT_PUBLIC_APP_URL jika diset, atau fallback ke origin request
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || origin;
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return `${cleanBase}/api/auth/google/callback`;
}

/**
 * Membentuk URL otorisasi Google OAuth 2.0.
 */
export function buildGoogleAuthUrl(origin: string, state: string): string {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID tidak ditemukan di environment variables.");
  }

  const redirectUri = getGoogleOAuthRedirectUri(origin);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

/**
 * Menukar auth code dari callback Google dengan Google Access Token & Profile Data.
 */
export async function exchangeGoogleCodeForUser(
  code: string,
  origin: string
): Promise<GoogleUserInfo> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Kredensial GOOGLE_CLIENT_ID atau GOOGLE_CLIENT_SECRET belum dikonfigurasi.");
  }

  const redirectUri = getGoogleOAuthRedirectUri(origin);

  // 1. Dapatkan token dari endpoint Google OAuth
  const tokenParams = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: tokenParams.toString(),
  });

  if (!tokenRes.ok) {
    const errorBody = await tokenRes.text();
    console.error("[Google OAuth] Gagal menukar token:", errorBody);
    throw new Error("Gagal memperoleh token akses dari Google.");
  }

  const tokenData = await tokenRes.json();
  const accessToken = tokenData.access_token;

  if (!accessToken) {
    throw new Error("Akses token tidak ditemukan dalam respons Google.");
  }

  // 2. Ambil informasi profil pengguna dari Google UserInfo endpoint
  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!userRes.ok) {
    throw new Error("Gagal mengambil informasi profil dari akun Google.");
  }

  const userInfo = (await userRes.json()) as GoogleUserInfo;

  if (!userInfo.email) {
    throw new Error("Akun Google ini tidak memiliki alamat email publik.");
  }

  if (userInfo.email_verified !== true) {
    throw new Error("Alamat email akun Google ini belum terverifikasi.");
  }

  return userInfo;
}

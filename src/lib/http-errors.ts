export type HttpErrorCode =
  | "400"
  | "401"
  | "403"
  | "404"
  | "405"
  | "408"
  | "429"
  | "500"
  | "502"
  | "503"
  | "504"
  | "505"
  | "DB"
  | "SYNC";

export type HttpErrorSeverity = "info" | "warning" | "error";

export type HttpErrorPrimaryAction = "retry" | "refresh" | "login" | "home" | "back";

export interface HttpErrorLocaleCopy {
  protocolLabel: string;
  title: string;
  description: string;
  recoveryTitle: string;
  recoverySteps: string[];
}

export interface HttpErrorDefinition {
  code: HttpErrorCode;
  numericStatus: number;
  severity: HttpErrorSeverity;
  primaryAction: HttpErrorPrimaryAction;
  id: HttpErrorLocaleCopy;
  en: HttpErrorLocaleCopy;
}

export const SUPPORTED_HTTP_ERROR_CODES: HttpErrorCode[] = [
  "400",
  "401",
  "403",
  "404",
  "405",
  "408",
  "429",
  "500",
  "502",
  "503",
  "504",
  "505",
];

export const HTTP_ERROR_CATALOG: Record<HttpErrorCode, HttpErrorDefinition> = {
  "400": {
    code: "400",
    numericStatus: 400,
    severity: "warning",
    primaryAction: "back",
    id: {
      protocolLabel: "HTTP 400 · Permintaan Tidak Valid",
      title: "Permintaan Tidak Dapat Diproses",
      description:
        "Server tidak dapat memahami permintaan karena format parameter, payload, atau struktur tautan tidak sesuai.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Periksa kembali format tautan atau parameter kueri pada bilah alamat.",
        "Kembali ke halaman sebelumnya dan ulangi pengisian formulir dengan data valid.",
        "Muat ulang halaman jika sesi sebelumnya menyimpan cache formulir lama.",
      ],
    },
    en: {
      protocolLabel: "HTTP 400 · Bad Request",
      title: "Request Could Not Be Processed",
      description:
        "The server rejected the request due to malformed parameters, invalid payload structure, or an unexpected URL format.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Check the address bar for malformed query parameters or typos.",
        "Return to the previous view and resubmit with valid inputs.",
        "Reload the page to clear any stale client-side request state.",
      ],
    },
  },
  "401": {
    code: "401",
    numericStatus: 401,
    severity: "warning",
    primaryAction: "login",
    id: {
      protocolLabel: "HTTP 401 · Autentikasi Diperlukan",
      title: "Identitas Belum Terverifikasi",
      description:
        "Sesi login Anda telah berakhir atau kredensial otorisasi tidak ditemukan untuk membuka sumber daya ini.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Masuk kembali menggunakan akun administrator yang terdaftar.",
        "Pastikan cookie sesi browser tidak diblokir oleh mode privat atau ekstensi.",
        "Jika Anda tidak memiliki akses pengelola, kembali ke halaman publik.",
      ],
    },
    en: {
      protocolLabel: "HTTP 401 · Unauthorized",
      title: "Authentication Required",
      description:
        "Your session has expired or valid authorization credentials are missing for this protected resource.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Sign in again using an authorized administrator account.",
        "Ensure browser cookies are enabled for active session persistence.",
        "Return to the public portfolio if you do not require console access.",
      ],
    },
  },
  "403": {
    code: "403",
    numericStatus: 403,
    severity: "error",
    primaryAction: "home",
    id: {
      protocolLabel: "HTTP 403 · Akses Dilarang",
      title: "Akses ke Sumber Daya Dibatasi",
      description:
        "Permintaan Anda dikenali oleh server, namun izin akses tidak mencukupi atau direktori ini dilindungi kebijakan keamanan.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Pastikan Anda masuk dengan akun yang memiliki hak akses sesuai.",
        "Ganti akun jika saat ini memakai sesi dengan level otorisasi berbeda.",
        "Hubungi pemilik sistem bila Anda merasa seharusnya memiliki izin.",
      ],
    },
    en: {
      protocolLabel: "HTTP 403 · Forbidden",
      title: "Access to This Resource Is Restricted",
      description:
        "The server understood the request, but your current credentials or security policy do not permit access.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Verify that you are signed in with the required administrator role.",
        "Switch accounts if your active session lacks permission for this route.",
        "Contact the site owner if you believe access should be granted.",
      ],
    },
  },
  "404": {
    code: "404",
    numericStatus: 404,
    severity: "info",
    primaryAction: "home",
    id: {
      protocolLabel: "HTTP 404 · Tidak Ditemukan",
      title: "Halaman Tidak Ditemukan",
      description:
        "Rute yang Anda tuju tidak terdaftar, telah dipindahkan ke struktur baru, atau alamat URL memiliki kesalahan pengetikan.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Periksa ejaan alamat URL pada bilah navigasi browser Anda.",
        "Gunakan kotak pencarian cepat atau rekomendasi rute di sebelah kiri.",
        "Kembali ke beranda atau jelajahi daftar halaman utama di bawah ini.",
      ],
    },
    en: {
      protocolLabel: "HTTP 404 · Not Found",
      title: "Page Not Found",
      description:
        "The requested route does not exist on this server, has been relocated, or the URL contains a typographical error.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Verify the spelling of the requested path in your browser address bar.",
        "Use the quick search bar or suggested route match to jump directly.",
        "Return to the home page or select one of the verified destinations below.",
      ],
    },
  },
  "405": {
    code: "405",
    numericStatus: 405,
    severity: "warning",
    primaryAction: "back",
    id: {
      protocolLabel: "HTTP 405 · Metode Tidak Diizinkan",
      title: "Metode Permintaan Tidak Didukung",
      description:
        "Endpoint tujuan mengenali URL yang diminta, tetapi menolak metode HTTP yang dikirim oleh browser atau klien.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Hindari mengakses rute aksi atau formulir secara langsung lewat bilah URL.",
        "Kembali ke halaman sebelumnya dan gunakan tombol aksi resmi di antarmuka.",
        "Muat ulang halaman jika masalah terjadi setelah sesi berpindah.",
      ],
    },
    en: {
      protocolLabel: "HTTP 405 · Method Not Allowed",
      title: "Request Method Not Allowed",
      description:
        "The target route exists, but the HTTP method sent by your browser or client is not permitted on this endpoint.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Avoid opening form-action or API-only endpoints directly in the address bar.",
        "Go back and trigger the action using the interface controls.",
        "Reload the page to synchronize the latest route handlers.",
      ],
    },
  },
  "408": {
    code: "408",
    numericStatus: 408,
    severity: "warning",
    primaryAction: "refresh",
    id: {
      protocolLabel: "HTTP 408 · Waktu Permintaan Habis",
      title: "Batas Waktu Koneksi Terlewati",
      description:
        "Server menutup koneksi karena permintaan membutuhkan waktu terlalu lama sebelum selesai dikirim dari jaringan Anda.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Periksa kestabilan koneksi internet Anda sebelum mengirim ulang.",
        "Tekan Muat Ulang untuk memulai koneksi baru yang lebih segar.",
        "Kembali ke beranda bila gangguan berlanjut di rute ini.",
      ],
    },
    en: {
      protocolLabel: "HTTP 408 · Request Timeout",
      title: "Connection Timed Out",
      description:
        "The server closed the connection because the incoming request took too long to complete over the network.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Verify that your network connection is stable before retrying.",
        "Reload the page to establish a fresh request cycle.",
        "Return home if the timeout persists on this route.",
      ],
    },
  },
  "429": {
    code: "429",
    numericStatus: 429,
    severity: "warning",
    primaryAction: "retry",
    id: {
      protocolLabel: "HTTP 429 · Terlalu Banyak Permintaan",
      title: "Batas Permintaan Sementara Tercapai",
      description:
        "Sistem pembatas laju (rate limit) menahan permintaan sementara untuk menjaga stabilitas layanan dan mencegah beban berlebih.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Tunggu beberapa saat (sekitar 30 hingga 60 detik) sebelum mencoba kembali.",
        "Hindari menekan tombol muat ulang atau kirim formulir berulang kali.",
        "Lanjutkan navigasi ke halaman lain sambil menunggu kuota pulih.",
      ],
    },
    en: {
      protocolLabel: "HTTP 429 · Too Many Requests",
      title: "Rate Limit Temporarily Reached",
      description:
        "Traffic protection temporarily paused requests from your connection to preserve system stability and prevent overload.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Wait 30 to 60 seconds before repeating your last request.",
        "Avoid clicking reload or submit multiple times in rapid succession.",
        "Return to safe navigation routes while the cooldown window resets.",
      ],
    },
  },
  "500": {
    code: "500",
    numericStatus: 500,
    severity: "error",
    primaryAction: "retry",
    id: {
      protocolLabel: "HTTP 500 · Kesalahan Internal Server",
      title: "Terjadi Kendala Internal Server",
      description:
        "Server mengalami pengecualian tak terduga saat memproses halaman ini. Kejadian telah dicatat untuk ditinjau.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Tekan Coba Lagi untuk merender ulang segmen halaman ini secara aman.",
        "Muat ulang penuh jika kendala berasal dari status sementara di browser.",
        "Salin detail pesan error di pojok kiri bawah bila perlu dilaporkan.",
      ],
    },
    en: {
      protocolLabel: "HTTP 500 · Internal Server Error",
      title: "Unexpected Server Exception",
      description:
        "The server encountered an unexpected condition while rendering this route. Diagnostics have been recorded for review.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Select Try Again to recover and re-render this route segment cleanly.",
        "Perform a full refresh if local client state fell out of sync.",
        "Copy the error reference in the bottom-left dock if reporting this issue.",
      ],
    },
  },
  "502": {
    code: "502",
    numericStatus: 502,
    severity: "error",
    primaryAction: "refresh",
    id: {
      protocolLabel: "HTTP 502 · Bad Gateway",
      title: "Respons Gateway Hulu Tidak Valid",
      description:
        "Server perantara menerima respons tidak sah atau terputus dari layanan backend saat meneruskan permintaan Anda.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Tunggu beberapa detik lalu muat ulang halaman ini.",
        "Jika deployment baru saja berlangsung, beri jeda singkat agar node siap.",
        "Kembali ke halaman utama apabila layanan masih menyelaraskan koneksi.",
      ],
    },
    en: {
      protocolLabel: "HTTP 502 · Bad Gateway",
      title: "Invalid Upstream Gateway Response",
      description:
        "An edge proxy or gateway received an invalid or dropped response from the upstream application server.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Wait a few seconds and reload the page to hit a healthy instance.",
        "If a deployment just finished, allow brief propagation time.",
        "Navigate back to the home page while upstream services stabilize.",
      ],
    },
  },
  "503": {
    code: "503",
    numericStatus: 503,
    severity: "warning",
    primaryAction: "refresh",
    id: {
      protocolLabel: "HTTP 503 · Layanan Tidak Tersedia",
      title: "Layanan Sedang Pemeliharaan atau Padat",
      description:
        "Server untuk sementara tidak siap menangani permintaan karena pemeliharaan terjadwal atau lonjakan beban sementara.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Muat ulang halaman setelah beberapa saat untuk memeriksa ketersediaan.",
        "Periksa koneksi jaringan Anda jika masalah muncul di seluruh rute.",
        "Kembali ke beranda atau hubungi kontak tersedia bila berlangsung lama.",
      ],
    },
    en: {
      protocolLabel: "HTTP 503 · Service Unavailable",
      title: "Service Temporarily Unavailable",
      description:
        "The application server is temporarily unable to handle the request due to maintenance or transient capacity load.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Reload the page shortly to check if normal capacity has resumed.",
        "Confirm your connection is active if multiple routes fail together.",
        "Return home or reach out via direct contact if downtime continues.",
      ],
    },
  },
  "504": {
    code: "504",
    numericStatus: 504,
    severity: "error",
    primaryAction: "retry",
    id: {
      protocolLabel: "HTTP 504 · Gateway Timeout",
      title: "Waktu Tunggu Layanan Hulu Habis",
      description:
        "Server gateway tidak menerima jawaban tepat waktu dari basis data atau layanan pemrosesan di balik layar.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Tekan Coba Lagi atau Muat Ulang untuk memicu kueri ulang.",
        "Hindari memuat filter berat secara bersamaan bila data cukup besar.",
        "Kembali ke halaman sebelumnya bila respons masih tertunda.",
      ],
    },
    en: {
      protocolLabel: "HTTP 504 · Gateway Timeout",
      title: "Upstream Service Timed Out",
      description:
        "The gateway waited for a response from an upstream database or service that did not complete within the allowed window.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Select Try Again or Refresh to initiate a clean request.",
        "Narrow heavy filters or queries if loading large datasets.",
        "Return to the previous page if upstream latency persists.",
      ],
    },
  },
  "505": {
    code: "505",
    numericStatus: 505,
    severity: "error",
    primaryAction: "refresh",
    id: {
      protocolLabel: "HTTP 505 · Versi HTTP Tidak Didukung",
      title: "Versi Protokol HTTP Tidak Didukung",
      description:
        "Server menolak memproses permintaan karena versi protokol HTTP yang digunakan klien atau proxy perantara tidak kompatibel.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Perbarui browser atau nonaktifkan ekstensi proxy yang memodifikasi header HTTP.",
        "Muat ulang halaman melalui koneksi HTTPS standar (HTTP/1.1 atau HTTP/2).",
        "Salin detail diagnostik di pojok kiri bawah jika memerlukan penyesuaian jaringan.",
      ],
    },
    en: {
      protocolLabel: "HTTP 505 · HTTP Version Not Supported",
      title: "HTTP Protocol Version Not Supported",
      description:
        "The server does not support the HTTP protocol version declared by the client or an intermediate network proxy.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Update your browser or disable proxy extensions altering HTTP headers.",
        "Reload over a standard HTTPS connection supporting HTTP/1.1 or HTTP/2.",
        "Copy the diagnostic record in the bottom-left corner if escalating network issues.",
      ],
    },
  },
  DB: {
    code: "DB",
    numericStatus: 503,
    severity: "warning",
    primaryAction: "retry",
    id: {
      protocolLabel: "503 · Database Pool Terputus",
      title: "Koneksi ke Basis Data Terputus",
      description:
        "Koneksi menuju serverless database pool sedang mengalami jeda jaringan atau cold start sementara.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Tekan Coba Lagi untuk membangunkan ulang koneksi pool PostgreSQL.",
        "Tunggu 3 hingga 5 detik bila instance database baru saja aktif dari idle.",
        "Salin kode error di pojok kiri bawah jika timeout terjadi terus-menerus.",
      ],
    },
    en: {
      protocolLabel: "503 · Database Connection Interrupted",
      title: "Database Pool Temporarily Unreachable",
      description:
        "The serverless database pool experienced a transient connection drop, cold start, or query timeout.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Select Try Again to re-establish a fresh PostgreSQL pool connection.",
        "Wait 3 to 5 seconds if the database instance is waking from idle.",
        "Copy the error reference in the bottom-left dock if the timeout persists.",
      ],
    },
  },
  SYNC: {
    code: "SYNC",
    numericStatus: 500,
    severity: "info",
    primaryAction: "refresh",
    id: {
      protocolLabel: "Pembaruan Aset · Sinkronisasi Versi",
      title: "Versi Aplikasi Baru Tersedia",
      description:
        "Berkas antarmuka telah diperbarui di server sehingga potongan kode lama di tab browser perlu disinkronkan ulang.",
      recoveryTitle: "Langkah Pemulihan",
      recoverySteps: [
        "Klik Muat Ulang Halaman untuk mengunduh bundel aset terbaru.",
        "Tutup tab duplikat lama bila pembaruan baru saja dideploy.",
        "Jika masih gagal, lakukan muat ulang keras (Ctrl/Cmd + Shift + R).",
      ],
    },
    en: {
      protocolLabel: "Asset Sync · Version Update",
      title: "New Application Version Available",
      description:
        "A newer deployment replaced client assets on the server, so cached chunks in this tab need to be reloaded.",
      recoveryTitle: "Recovery Steps",
      recoverySteps: [
        "Click Refresh Page to load the latest application bundles.",
        "Close older stale tabs if a deployment completed just now.",
        "Run a hard reload (Ctrl/Cmd + Shift + R) if cached scripts remain.",
      ],
    },
  },
};

export function isChunkLoadFailure(error?: (Error & { digest?: string }) | null): boolean {
  if (!error) return false;
  if (error.name === "ChunkLoadError") return true;
  const msg = error.message || "";
  return (
    msg.includes("ChunkLoadError") ||
    msg.includes("Failed to load chunk") ||
    msg.includes("Loading chunk")
  );
}

export function isDatabaseConnectionFailure(
  error?: (Error & { digest?: string }) | null
): boolean {
  if (!error?.message) return false;
  const msg = error.message;
  return (
    msg.includes("Can't reach database server") ||
    msg.includes("Environment variable not found: DATABASE_URL") ||
    msg.includes("Connection pool timeout") ||
    msg.includes("Timed out fetching a new connection") ||
    msg.includes("Server has closed the connection") ||
    msg.includes("prepared statement") ||
    msg.includes("pooled.db.prisma.io") ||
    msg.includes("ECONNRESET") ||
    msg.includes("ETIMEDOUT") ||
    msg.includes("socket hang up") ||
    msg.includes("P1001") ||
    msg.includes("P1002") ||
    msg.includes("P1008") ||
    msg.includes("P1017") ||
    msg.includes("P2024") ||
    msg.includes("42P05")
  );
}

export function normalizeHttpErrorCode(raw?: string | number | null): HttpErrorCode | null {
  if (raw === null || raw === undefined) return null;
  const normalized = String(raw).trim().toUpperCase();
  if (normalized === "DB" || normalized === "DATABASE") return "DB";
  if (normalized === "SYNC" || normalized === "CHUNK") return "SYNC";
  if (normalized in HTTP_ERROR_CATALOG) {
    return normalized as HttpErrorCode;
  }
  return null;
}

export function resolveHttpErrorDefinition(options: {
  type?: string;
  statusCode?: string | number;
  error?: (Error & { digest?: string }) | null;
}): HttpErrorDefinition {
  if (isChunkLoadFailure(options.error)) {
    return HTTP_ERROR_CATALOG.SYNC;
  }
  if (options.type === "database" || isDatabaseConnectionFailure(options.error)) {
    return HTTP_ERROR_CATALOG.DB;
  }

  const fromStatus = normalizeHttpErrorCode(options.statusCode);
  if (fromStatus) return HTTP_ERROR_CATALOG[fromStatus];

  const fromType = normalizeHttpErrorCode(options.type);
  if (fromType) return HTTP_ERROR_CATALOG[fromType];

  if (options.error) return HTTP_ERROR_CATALOG["500"];
  return HTTP_ERROR_CATALOG["404"];
}

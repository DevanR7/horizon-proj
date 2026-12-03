import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

function extractHostname(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const host = new URL(rawUrl.trim()).hostname.toLowerCase();
    return host && host !== "localhost" && host !== "127.0.0.1" ? host : null;
  } catch {
    return null;
  }
}

const DEFAULT_ALLOWED_IMAGE_HOSTS = [
  "avatars.githubusercontent.com",
  "github.com",
  "raw.githubusercontent.com",
  "user-images.githubusercontent.com",
  "cdn.discordapp.com",
  "media.discordapp.net",
  "i.scdn.co",
  "lh3.googleusercontent.com",
  "images.unsplash.com",
  "res.cloudinary.com",
  "**.r2.dev",
  "**.cloudflarestorage.com",
  "**.supabase.co",
  "**.amazonaws.com",
  "**.vercel-storage.com",
];

const extraImageHosts = [
  extractHostname(process.env.NEXT_PUBLIC_SITE_URL),
  extractHostname(process.env.NEXT_PUBLIC_APP_URL),
  extractHostname(process.env.S3_PUBLIC_URL),
  ...(process.env.IMAGE_ALLOWED_DOMAINS || "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter((h) => Boolean(h) && !h.includes("/") && h !== "**"),
].filter((h): h is string => Boolean(h));

const allowedImageHostnames = Array.from(
  new Set([...DEFAULT_ALLOWED_IMAGE_HOSTS, ...extraImageHosts])
);

function buildCspHeader(frameAncestors: "'self'" | "'none'"): string {
  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'self' blob:",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${
      isDev ? " 'unsafe-eval'" : ""
    } https://challenges.cloudflare.com https://unpkg.com https://cdn.jsdelivr.net`,
    "worker-src 'self' blob: https://unpkg.com https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self' https:",
    "frame-src 'self' blob: https:",
  ];
  return directives.join("; ");
}

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ["motion", "ogl", "three"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    remotePatterns: allowedImageHostnames.map((hostname) => ({
      protocol: "https" as const,
      hostname,
      port: "",
    })),
    maximumRedirects: 0,
    maximumResponseBody: 10_000_000,
    dangerouslyAllowLocalIP: false,
    dangerouslyAllowSVG: false,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "@hugeicons/react", "simple-icons", "recharts"],
    agentUpgrade: "security",
  },
  compiler: {
    // Otomatis bersihkan console.log / console.info dari browser di mode production
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Content-Security-Policy",
            value: buildCspHeader("'self'"),
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "off",
          },
        ],
      },
      {
        // Anti-Caching, Anti-History Leak & Kunci Ketat Clickjacking untuk Seluruh Rute Admin
        source: "/admin/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Content-Security-Policy",
            value: buildCspHeader("'none'"),
          },
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
          {
            key: "Expires",
            value: "0",
          },
        ],
      },
      {
        // Anti-Caching untuk Seluruh Endpoint Admin API
        source: "/api/admin/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
          {
            key: "Expires",
            value: "0",
          },
        ],
      },
      {
        // Proteksi seluruh berkas unggahan dari MIME-sniffing
        source: "/uploads/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
        ],
      },
      {
        // Izinkan dokumen PDF lokal & unduhan CV dirender plugin PDF browser di frame same-origin
        source: "/uploads/:path*.pdf",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; object-src 'self' blob:; frame-ancestors 'self'",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
        ],
      },
      {
        source: "/api/resume/download",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; object-src 'self' blob:; frame-ancestors 'self'",
          },
        ],
      },
      {
        // Proteksi Berkas SVG: Cegah eksekusi script berbahaya (Stored XSS) dengan sandbox ketat
        source: "/uploads/:path*.svg",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; style-src 'unsafe-inline'; sandbox",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/case-studies",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/works",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/portfolio",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/certifications",
        destination: "/certificates",
        permanent: true,
      },
      {
        source: "/certificates-and-credentials",
        destination: "/certificates",
        permanent: true,
      },
      {
        source: "/activities",
        destination: "/experience?tab=organization",
        permanent: true,
      },
      {
        source: "/organizations",
        destination: "/experience?tab=organization",
        permanent: true,
      },
      {
        source: "/activity-and-leadership",
        destination: "/experience?tab=organization",
        permanent: true,
      },
      {
        source: "/recovery",
        destination: "/admin/recovery",
        permanent: false,
      },
      {
        source: "/forgot-password",
        destination: "/admin/recovery",
        permanent: false,
      },
      {
        source: "/faq",
        destination: "/contact#faq",
        permanent: false,
      },
      {
        source: "/explore",
        destination: "/#explore",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          source: "/uploads/:path*",
          destination: "/api/uploads/:path*",
        },
      ],
    };
  },
};

export default nextConfig;

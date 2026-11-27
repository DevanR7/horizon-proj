import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ["motion", "framer-motion", "ogl", "three"],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
        port: "",
      },
    ],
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
            value: "frame-ancestors 'self'",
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
            value: "frame-ancestors 'none'",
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
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ["motion", "framer-motion", "ogl", "three"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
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
        ],
      },
      {
        // Proteksi Berkas SVG: Cegah eksekusi script berbahaya (Stored XSS)
        source: "/uploads/:path*.svg",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; style-src 'unsafe-inline'",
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
        source: "/process",
        destination: "/about#process",
        permanent: false,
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
        source: "/organizations",
        destination: "/activities",
        permanent: true,
      },
      {
        source: "/activity-and-leadership",
        destination: "/activities",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

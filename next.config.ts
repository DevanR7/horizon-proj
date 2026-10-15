import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ["motion", "framer-motion"],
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

// Updated configuration timestamp: 2026-10-07
export default nextConfig;

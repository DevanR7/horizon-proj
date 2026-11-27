import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Devan Ramiro Putra | Software Engineer & Systems Architect",
    short_name: "Devan",
    description: "Personal developer portfolio and engineering case studies crafted with modern web systems.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0f17",
    theme_color: "#0b0f17",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
      {
        src: "/Horizon-Logo-White.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    categories: ["portfolio", "developer", "productivity", "utilities"],
    shortcuts: [
      {
        name: "Projects",
        url: "/projects",
        description: "View curated portfolio projects and case studies",
      },
      {
        name: "Experience",
        url: "/experience",
        description: "Career and education timeline",
      },
      {
        name: "Contact",
        url: "/contact",
        description: "Send collaboration inquiry or proposal",
      },
      {
        name: "Admin Dashboard",
        url: "/admin",
        description: "Access the Horizon management console",
      },
    ],
  };
}

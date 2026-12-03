import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Devan Ramiro Putra, Tjen | Full-Stack Web Developer & Systems Analyst",
    short_name: "Devan",
    description:
      "Portfolio of Devan Ramiro Putra, Tjen, S.Kom. (Cum Laude, GPA 3.93): ERP systems architecture, full-stack web engineering, and 3D multimedia craft.",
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

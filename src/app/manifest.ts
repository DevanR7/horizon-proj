import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Project Horizon",
    short_name: "Project Horizon",
    description: "Project Horizon CMS & Portfolio Management Dashboard.",
    start_url: "/admin",
    scope: "/admin",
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
    categories: ["productivity", "utilities", "business"],
    shortcuts: [
      {
        name: "Dashboard",
        url: "/admin",
        description: "Open Project Horizon admin overview",
      },
      {
        name: "Projects",
        url: "/admin/projects",
        description: "Manage portfolio projects and case studies",
      },
      {
        name: "Experience",
        url: "/admin/experience",
        description: "Manage career and education timeline",
      },
      {
        name: "Messages",
        url: "/admin/messages",
        description: "View incoming contact inquiries",
      },
    ],
  };
}

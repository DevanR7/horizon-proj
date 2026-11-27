import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";

export const revalidate = 3600; // Cache dan revalidasi sitemap setiap 1 jam

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    "https://horizon.dev";

  const baseUrl = siteUrl.replace(/\/+$/, "");
  const now = new Date();

  // 1. Rute Statis Publik Inti
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/experience`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/process`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/certificates`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  // 2. Rute Dinamis Studi Kasus Portofolio (/projects/[slug])
  let projectRoutes: MetadataRoute.Sitemap = [];
  try {
    const projects = await prisma.project.findMany({
      select: {
        slug: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    projectRoutes = projects
      .filter((p) => Boolean(p.slug))
      .map((p) => ({
        url: `${baseUrl}/projects/${encodeURIComponent(p.slug)}`,
        lastModified: p.updatedAt || now,
        changeFrequency: "weekly",
        priority: 0.85,
      }));
  } catch (error) {
    console.warn("[sitemap] Tidak dapat memuat daftar proyek dari database saat kompilasi sitemap:", error);
  }

  return [...staticRoutes, ...projectRoutes];
}

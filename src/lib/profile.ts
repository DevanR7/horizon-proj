import { cache } from "react";
import prisma, { isBuildPhase } from "@/lib/prisma";

/**
 * Cached profile fetcher.
 * Deduplicates multiple `prisma.profile.findFirst()` queries in the same render tree.
 * Hanya mengembalikan null saat build statis jika DB tidak tersedia; saat runtime error dilempar ke error boundary.
 */
export const getProfile = cache(async () => {
  try {
    return await prisma.profile.findFirst();
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[getProfile] Database tidak tersedia saat fase build:", error);
      return null;
    }
    throw error;
  }
});

/**
 * Cached projects for public command palette quick search & featured footer links.
 * Menggabungkan kebutuhan quick search dan featured projects dalam satu query per-request.
 */
export const getQuickSearchProjects = cache(async (take: number = 10) => {
  try {
    return await prisma.project.findMany({
      take,
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        isFeatured: true,
      },
      orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    });
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[getQuickSearchProjects] Database tidak tersedia saat fase build:", error);
      return [];
    }
    throw error;
  }
});

/**
 * Cached featured projects fetcher.
 * Memakai ulang hasil query `getQuickSearchProjects` pada render tree yang sama untuk menghemat koneksi pool.
 */
export const getFeaturedProjects = cache(async (take: number = 5) => {
  if (take <= 10) {
    const candidates = await getQuickSearchProjects(10);
    return candidates
      .filter((p) => p.isFeatured)
      .slice(0, take)
      .map(({ id, title, slug }) => ({ id, title, slug }));
  }

  try {
    return await prisma.project.findMany({
      where: { isFeatured: true },
      take,
      select: { id: true, title: true, slug: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[getFeaturedProjects] Database tidak tersedia saat fase build:", error);
      return [];
    }
    throw error;
  }
});

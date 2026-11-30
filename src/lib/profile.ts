import { cache } from "react";
import prisma, { isBuildPhase } from "@/lib/prisma";
import {
  findPrimaryActiveResume,
  listActiveResumesPublic,
  type PublicResumeSummary,
} from "@/lib/resumes-db";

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

export type PublicResumeOption = PublicResumeSummary;

/**
 * Cached active primary resume fetcher for public CV download endpoints.
 */
export const getPrimaryResume = cache(async () => {
  try {
    return await findPrimaryActiveResume();
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[getPrimaryResume] Database tidak tersedia saat fase build:", error);
      return null;
    }
    console.error("[getPrimaryResume] Gagal mengambil data CV utama:", error);
    return null;
  }
});

/**
 * Cached list of all active resumes available for public selection & download.
 */
export const getActiveResumes = cache(async (): Promise<PublicResumeOption[]> => {
  try {
    return await listActiveResumesPublic();
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[getActiveResumes] Database tidak tersedia saat fase build:", error);
      return [];
    }
    console.error("[getActiveResumes] Gagal mengambil daftar CV aktif:", error);
    return [];
  }
});

/**
 * Cached total count of resumes (active + inactive) to distinguish
 * "all resumes intentionally deactivated" from "no Resume records created yet".
 */
export const getTotalResumesCount = cache(async (): Promise<number> => {
  try {
    return await prisma.resume.count();
  } catch {
    return 0;
  }
});



import { cache } from "react";
import prisma from "@/lib/prisma";

/**
 * Cached profile fetcher
 * Deduplicates multiple `prisma.profile.findFirst()` queries in the same render tree
 * (e.g. PortfolioShell + individual page components).
 */
export const getProfile = cache(async () => {
  try {
    return await prisma.profile.findFirst();
  } catch (error) {
    console.error("Failed to load profile:", error);
    return null;
  }
});

/**
 * Cached featured projects fetcher
 * Used across PortfolioShell and footer links.
 */
export const getFeaturedProjects = cache(async (take: number = 5) => {
  try {
    return await prisma.project.findMany({
      where: { isFeatured: true },
      take,
      select: { id: true, title: true, slug: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
  } catch (error) {
    console.error("Failed to load featured projects:", error);
    return [];
  }
});

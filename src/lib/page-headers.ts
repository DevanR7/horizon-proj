import { cache } from "react";
import prisma from "@/lib/prisma";
import { PageHeaderItem, DEFAULT_PAGE_HEADERS } from "./page-headers-types";

export * from "./page-headers-types";

/**
 * Retrieve page header data with fallback to defaults
 * Deduplicated per-request via React cache() across generateMetadata() and Page rendering.
 */
export const getPageHeader = cache(async (pageKey: string): Promise<PageHeaderItem> => {
  const fallback = DEFAULT_PAGE_HEADERS[pageKey] || { pageKey };

  try {
    const pageHeaderDelegate = (prisma as any)?.pageHeader;
    if (!pageHeaderDelegate || typeof pageHeaderDelegate.findUnique !== "function") {
      return fallback;
    }

    let record = await pageHeaderDelegate.findUnique({
      where: { pageKey },
    });

    if (!record && pageKey === "projects") {
      record = await pageHeaderDelegate.findUnique({
        where: { pageKey: "case-studies" },
      });
    }

    if (!record) return fallback;

    return {
      pageKey: record.pageKey,
      tag: record.tag || fallback.tag,
      tagId: record.tagId || fallback.tagId,
      heading: record.heading || fallback.heading,
      headingId: record.headingId || fallback.headingId,
      subheading: record.subheading || fallback.subheading,
      subheadingId: record.subheadingId || fallback.subheadingId,
      badge: record.badge || fallback.badge,
      badgeId: record.badgeId || fallback.badgeId,
    };
  } catch (err) {
    console.error(`Failed to load page header for ${pageKey}:`, err);
    return fallback;
  }
});

/**
 * Retrieve all page headers for the CMS admin panel
 */
export async function getAllPageHeaders(): Promise<Record<string, PageHeaderItem>> {
  const result: Record<string, PageHeaderItem> = { ...DEFAULT_PAGE_HEADERS };

  try {
    const pageHeaderDelegate = (prisma as any)?.pageHeader;
    if (!pageHeaderDelegate || typeof pageHeaderDelegate.findMany !== "function") {
      return result;
    }

    const records = await pageHeaderDelegate.findMany();
    for (const r of records) {
      const fallback = DEFAULT_PAGE_HEADERS[r.pageKey];
      result[r.pageKey] = {
        pageKey: r.pageKey,
        tag: r.tag ?? fallback?.tag ?? null,
        tagId: r.tagId ?? fallback?.tagId ?? null,
        heading: r.heading ?? fallback?.heading ?? null,
        headingId: r.headingId ?? fallback?.headingId ?? null,
        subheading: r.subheading ?? fallback?.subheading ?? null,
        subheadingId: r.subheadingId ?? fallback?.subheadingId ?? null,
        badge: r.badge ?? fallback?.badge ?? null,
        badgeId: r.badgeId ?? fallback?.badgeId ?? null,
      };
    }
    // If "projects" header is not customized in DB but "case-studies" is, mirror it for "projects"
    if (result["case-studies"] && (!records.some((r: any) => r.pageKey === "projects"))) {
      result.projects = {
        ...result["case-studies"],
        pageKey: "projects",
      };
    }
  } catch (err) {
    console.error("Failed to load all page headers:", err);
  }

  return result;
}

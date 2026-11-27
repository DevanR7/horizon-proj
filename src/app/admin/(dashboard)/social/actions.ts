"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { SocialLinkItem } from "@/types/social";
import { requireAdmin } from "@/lib/auth";
import { sanitizeUrl } from "@/lib/sanitize";

function sanitizeSocialLinkItems(items: SocialLinkItem[]): {
  cleaned: SocialLinkItem[];
  invalidUrl?: string;
} {
  const cleaned: SocialLinkItem[] = [];
  for (const item of items) {
    const rawUrl = item.url?.trim() || "";
    if (!rawUrl) {
      cleaned.push({ ...item, url: "" });
      continue;
    }
    const safeUrl = sanitizeUrl(rawUrl, { allowRelative: false, allowMailto: true });
    if (!safeUrl) {
      return { cleaned: [], invalidUrl: rawUrl };
    }
    cleaned.push({ ...item, url: safeUrl });
  }
  return { cleaned };
}

function safeRevalidate(paths: string[]) {
  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch (e) {
      // ignore revalidation error in environments where cache isn't active
    }
  }
}

/**
 * Save updated list of social links with automatic synchronization of
 * legacy githubUrl & linkedinUrl fields.
 */
export async function saveSocialLinksAction(socialLinks: SocialLinkItem[]) {
  try {
    await requireAdmin();
    const profile = await prisma.profile.findFirst();
    if (!profile) {
      return { success: false, error: "Data profil belum dibuat di sistem." };
    }

    const { cleaned: safeLinks, invalidUrl } = sanitizeSocialLinkItems(socialLinks);
    if (invalidUrl) {
      return {
        success: false,
        error: "Terdapat URL media sosial yang tidak aman atau tidak valid. Gunakan protokol https://.",
      };
    }

    const socialLinksJson = JSON.stringify(safeLinks);

    // Auto-detect githubUrl and linkedinUrl from enabled items
    let githubUrl = profile.githubUrl;
    let linkedinUrl = profile.linkedinUrl;

    const gh = safeLinks.find((i) => i.platform === "github" && i.isEnabled && i.url);
    if (gh) githubUrl = gh.url;

    const li = safeLinks.find((i) => i.platform === "linkedin" && i.isEnabled && i.url);
    if (li) linkedinUrl = li.url;

    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        socialLinks: socialLinksJson,
        githubUrl,
        linkedinUrl,
      },
    });

    safeRevalidate([
      "/admin/social",
      "/admin/profile",
      "/admin/metrics",
      "/admin",
      "/",
      "/contact",
      "/about",
    ]);

    return { success: true };
  } catch (error: any) {
    console.error("Save social links error:", error);
    return { success: false, error: error.message || "Gagal menyimpan tautan sosial." };
  }
}

/**
 * Save presence, telemetry, and security credentials (GitHub, Discord, Wakatime, Matrix, PGP, Hero status).
 */
export async function saveSocialPresenceAction(formData: FormData) {
  try {
    await requireAdmin();
    const profile = await prisma.profile.findFirst();
    if (!profile) {
      return { success: false, error: "Data profil belum dibuat di sistem." };
    }

    const githubUsername = (formData.get("githubUsername") as string)?.trim() || "DevanR7";
    const discordUserId = (formData.get("discordUserId") as string)?.trim() || null;
    const wakatimeUser = (formData.get("wakatimeUser") as string)?.trim() || null;
    const matrixHandle = (formData.get("matrixHandle") as string)?.trim() || null;
    const pgpKey = (formData.get("pgpKey") as string)?.trim() || null;
    const availability = (formData.get("availability") as string)?.trim() || null;
    const socialProof = (formData.get("socialProof") as string)?.trim() || null;

    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        githubUsername,
        discordUserId,
        wakatimeUser,
        matrixHandle,
        pgpKey,
        availability,
        socialProof,
      } as any,
    });

    safeRevalidate([
      "/admin/social",
      "/admin/profile",
      "/admin/metrics",
      "/admin",
      "/",
      "/contact",
      "/about",
    ]);

    return { success: true };
  } catch (error: any) {
    console.error("Save social presence error:", error);
    return { success: false, error: error.message || "Gagal menyimpan konfigurasi presensi." };
  }
}

/**
 * Save all social links + telemetry + hero presence in a single atomic transaction.
 */
export async function saveAllSocialConfigAction(
  formData: FormData,
  socialLinks: SocialLinkItem[]
) {
  try {
    await requireAdmin();
    const profile = await prisma.profile.findFirst();
    if (!profile) {
      return { success: false, error: "Data profil belum dibuat di sistem." };
    }

    const githubUsername = (formData.get("githubUsername") as string)?.trim() || "DevanR7";
    const discordUserId = (formData.get("discordUserId") as string)?.trim() || null;
    const wakatimeUser = (formData.get("wakatimeUser") as string)?.trim() || null;
    const matrixHandle = (formData.get("matrixHandle") as string)?.trim() || null;
    const pgpKey = (formData.get("pgpKey") as string)?.trim() || null;
    const availability = (formData.get("availability") as string)?.trim() || null;
    const socialProof = (formData.get("socialProof") as string)?.trim() || null;

    const { cleaned: safeLinks, invalidUrl } = sanitizeSocialLinkItems(socialLinks);
    if (invalidUrl) {
      return {
        success: false,
        error: "Terdapat URL media sosial yang tidak aman atau tidak valid. Gunakan protokol https://.",
      };
    }

    const socialLinksJson = JSON.stringify(safeLinks);

    let githubUrl = profile.githubUrl;
    let linkedinUrl = profile.linkedinUrl;

    const gh = safeLinks.find((i) => i.platform === "github" && i.isEnabled && i.url);
    if (gh) githubUrl = gh.url;

    const li = safeLinks.find((i) => i.platform === "linkedin" && i.isEnabled && i.url);
    if (li) linkedinUrl = li.url;

    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        socialLinks: socialLinksJson,
        githubUrl,
        linkedinUrl,
        githubUsername,
        discordUserId,
        wakatimeUser,
        matrixHandle,
        pgpKey,
        availability,
        socialProof,
      } as any,
    });

    safeRevalidate([
      "/admin/social",
      "/admin/profile",
      "/admin/metrics",
      "/admin",
      "/",
      "/contact",
      "/about",
    ]);

    return { success: true };
  } catch (error: any) {
    console.error("Save all social config error:", error);
    return { success: false, error: error.message || "Gagal menyimpan konfigurasi." };
  }
}

"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { SocialLinkItem } from "@/types/social";
import { requireAdmin } from "@/lib/auth";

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

    const socialLinksJson = JSON.stringify(socialLinks);

    // Auto-detect githubUrl and linkedinUrl from enabled items
    let githubUrl = profile.githubUrl;
    let linkedinUrl = profile.linkedinUrl;

    const gh = socialLinks.find((i) => i.platform === "github" && i.isEnabled && i.url);
    if (gh) githubUrl = gh.url;

    const li = socialLinks.find((i) => i.platform === "linkedin" && i.isEnabled && i.url);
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

    const socialLinksJson = JSON.stringify(socialLinks);

    let githubUrl = profile.githubUrl;
    let linkedinUrl = profile.linkedinUrl;

    const gh = socialLinks.find((i) => i.platform === "github" && i.isEnabled && i.url);
    if (gh) githubUrl = gh.url;

    const li = socialLinks.find((i) => i.platform === "linkedin" && i.isEnabled && i.url);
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

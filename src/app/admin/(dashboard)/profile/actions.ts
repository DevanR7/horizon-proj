"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function updateProfileAction(formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  const title = (formData.get("title") as string)?.trim();
  const bio = (formData.get("bio") as string)?.trim();
  const heroDesc = (formData.get("heroDesc") as string)?.trim() || null;
  let avatarUrl = (formData.get("avatarUrl") as string)?.trim() || null;
  const cvUrl = (formData.get("cvUrl") as string)?.trim() || null;
  const email = (formData.get("email") as string)?.trim() || null;
  const phone = (formData.get("phone") as string)?.trim() || null;
  const location = (formData.get("location") as string)?.trim() || null;
  const socialLinksRaw = (formData.get("socialLinks") as string)?.trim() || null;
  let githubUrl = (formData.get("githubUrl") as string)?.trim() || null;
  let linkedinUrl = (formData.get("linkedinUrl") as string)?.trim() || null;
  const availability = (formData.get("availability") as string)?.trim() || null;
  const socialProof = (formData.get("socialProof") as string)?.trim() || null;
  const pgpKey = (formData.get("pgpKey") as string)?.trim() || null;
  const matrixHandle = (formData.get("matrixHandle") as string)?.trim() || null;
  const ethosQuote = (formData.get("ethosQuote") as string)?.trim() || null;
  const ethosQuoteId = (formData.get("ethosQuoteId") as string)?.trim() || null;
  const experienceHeading = (formData.get("experienceHeading") as string)?.trim() || null;
  const experienceHeadingId = (formData.get("experienceHeadingId") as string)?.trim() || null;
  const experienceDesc = (formData.get("experienceDesc") as string)?.trim() || null;
  const experienceDescId = (formData.get("experienceDescId") as string)?.trim() || null;

  // Auto-sync githubUrl and linkedinUrl if socialLinks is provided
  if (socialLinksRaw) {
    try {
      const parsed = JSON.parse(socialLinksRaw);
      if (Array.isArray(parsed)) {
        const gh = parsed.find((i: any) => i.platform === "github" && i.isEnabled && i.url);
        if (gh) githubUrl = gh.url;
        const li = parsed.find((i: any) => i.platform === "linkedin" && i.isEnabled && i.url);
        if (li) linkedinUrl = li.url;
      }
    } catch {
      // ignore JSON parse error
    }
  }

  // Handle direct file upload if present
  const avatarFile = formData.get("avatarFile") as File | null;
  if (avatarFile && avatarFile.size > 0 && avatarFile.name) {
    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "avatars");
      await mkdir(uploadDir, { recursive: true });
      const ext = path.extname(avatarFile.name) || ".jpg";
      const fileName = `avatar-${Date.now()}-${Math.random().toString(36).substring(2, 7)}${ext.toLowerCase()}`;
      const filePath = path.join(uploadDir, fileName);
      const bytes = await avatarFile.arrayBuffer();
      await writeFile(filePath, Buffer.from(bytes));
      avatarUrl = `/uploads/avatars/${fileName}`;
    } catch (err: any) {
      console.error("Direct avatar file upload error:", err);
    }
  }

  if (!name || !title || !bio) {
    return { success: false, error: "Nama, Gelar/Posisi, dan Bio wajib diisi." };
  }

  try {
    const existing = await prisma.profile.findFirst();

    if (existing) {
      await (prisma.profile as any).update({
        where: { id: existing.id },
        data: {
          name,
          title,
          bio,
          heroDesc,
          ethosQuote,
          ethosQuoteId,
          experienceHeading,
          experienceHeadingId,
          experienceDesc,
          experienceDescId,
          avatarUrl,
          cvUrl,
          email,
          phone,
          location,
          githubUrl,
          linkedinUrl,
          socialLinks: socialLinksRaw,
          availability,
          socialProof,
          pgpKey,
          matrixHandle,
        },
      });
    } else {
      await (prisma.profile as any).create({
        data: {
          name,
          title,
          bio,
          heroDesc,
          ethosQuote,
          ethosQuoteId,
          experienceHeading,
          experienceHeadingId,
          experienceDesc,
          experienceDescId,
          avatarUrl,
          cvUrl,
          email,
          phone,
          location,
          githubUrl,
          linkedinUrl,
          socialLinks: socialLinksRaw,
          availability,
          socialProof,
          pgpKey,
          matrixHandle,
        },
      });
    }

    safeRevalidate([
      "/admin/profile",
      "/admin/profile/edit",
      "/admin",
      "/",
      "/about",
      "/contact",
      "/process",
      "/projects",
      "/case-studies",
      "/experience",
    ]);
    return { success: true };
  } catch (error: any) {
    console.error("Update profile error:", error);
    return { success: false, error: "Gagal memperbarui profil: " + error.message };
  }
}

function safeRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // ignore outside request context
    }
  }
}

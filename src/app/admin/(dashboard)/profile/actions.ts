"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { requireAdmin, createSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit-log";
import { checkRateLimit, recordFailedAttempt, resetRateLimit } from "@/lib/rate-limit";
import { parseProfileTitles, serializeProfileTitles } from "@/lib/profile-titles";
import { sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";
import { deleteStoredFile } from "@/lib/storage";

export async function updateProfileAction(formData: FormData) {
  try {
    await requireAdmin();

    const name = (formData.get("name") as string)?.trim();
    let title = (formData.get("title") as string)?.trim();
    if (title && (title.includes("[object Object]") || title.startsWith("[") || title.includes("//"))) {
      const parsed = parseProfileTitles(title);
      title = serializeProfileTitles(parsed);
    }
    const rawBio = (formData.get("bio") as string)?.trim();
    const bio = rawBio ? sanitizeHtml(rawBio) : "";
    const rawHeroDesc = (formData.get("heroDesc") as string)?.trim() || null;
    const heroDesc = rawHeroDesc ? sanitizeHtml(rawHeroDesc) : null;
    const rawAvatarUrl = (formData.get("avatarUrl") as string)?.trim() || null;
    let avatarUrl = rawAvatarUrl ? sanitizeUrl(rawAvatarUrl, { allowRelative: true }) : null;
    if (rawAvatarUrl && !avatarUrl) {
      return { success: false, error: "URL avatar tidak valid." };
    }
    const rawCvUrl = (formData.get("cvUrl") as string)?.trim() || null;
    const cvUrl = rawCvUrl ? sanitizeUrl(rawCvUrl, { allowRelative: true }) : null;
    if (rawCvUrl && !cvUrl) {
      return { success: false, error: "URL berkas CV tidak valid." };
    }
    const email = (formData.get("email") as string)?.trim() || null;
    const phone = (formData.get("phone") as string)?.trim() || null;
    const location = (formData.get("location") as string)?.trim() || null;
    let socialLinksRaw = (formData.get("socialLinks") as string)?.trim() || null;
    const rawGithubUrl = (formData.get("githubUrl") as string)?.trim() || null;
    let githubUrl = rawGithubUrl ? sanitizeUrl(rawGithubUrl, { allowRelative: false }) : null;
    const rawLinkedinUrl = (formData.get("linkedinUrl") as string)?.trim() || null;
    let linkedinUrl = rawLinkedinUrl ? sanitizeUrl(rawLinkedinUrl, { allowRelative: false }) : null;
    const socialProof = (formData.get("socialProof") as string)?.trim() || null;
    const pgpKey = (formData.get("pgpKey") as string)?.trim() || null;
    const matrixHandle = (formData.get("matrixHandle") as string)?.trim() || null;
    const rawEthosQuote = (formData.get("ethosQuote") as string)?.trim() || null;
    const ethosQuote = rawEthosQuote ? sanitizeHtml(rawEthosQuote) : null;
    const rawEthosQuoteId = (formData.get("ethosQuoteId") as string)?.trim() || null;
    const ethosQuoteId = rawEthosQuoteId ? sanitizeHtml(rawEthosQuoteId) : null;
    const experienceHeading = (formData.get("experienceHeading") as string)?.trim() || null;
    const experienceHeadingId = (formData.get("experienceHeadingId") as string)?.trim() || null;
    const rawExperienceDesc = (formData.get("experienceDesc") as string)?.trim() || null;
    const experienceDesc = rawExperienceDesc ? sanitizeHtml(rawExperienceDesc) : null;
    const rawExperienceDescId = (formData.get("experienceDescId") as string)?.trim() || null;
    const experienceDescId = rawExperienceDescId ? sanitizeHtml(rawExperienceDescId) : null;

    // Auto-sync and sanitize socialLinks URLs if provided
    if (socialLinksRaw) {
      try {
        const parsed = JSON.parse(socialLinksRaw);
        if (Array.isArray(parsed)) {
          const sanitizedItems = parsed.map((item: any) => ({
            ...item,
            url: item?.url
              ? sanitizeUrl(String(item.url), { allowRelative: false, allowMailto: true }) || ""
              : "",
          }));
          socialLinksRaw = JSON.stringify(sanitizedItems);
          const gh = sanitizedItems.find((i: any) => i.platform === "github" && i.isEnabled && i.url);
          if (gh) githubUrl = gh.url;
          const li = sanitizedItems.find((i: any) => i.platform === "linkedin" && i.isEnabled && i.url);
          if (li) linkedinUrl = li.url;
        }
      } catch {
        socialLinksRaw = null;
      }
    }

    // Handle direct file upload safely with strict size & MIME validation
    const avatarFile = formData.get("avatarFile") as File | null;
    if (avatarFile && avatarFile.size > 0 && avatarFile.name) {
      const allowedImageExtensions = [".jpg", ".jpeg", ".png", ".webp", ".avif"];
      const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
      const rawExt = path.extname(avatarFile.name).toLowerCase();

      if (!allowedImageExtensions.includes(rawExt) || !allowedMimes.includes(avatarFile.type)) {
        return {
          success: false,
          error: "Format berkas avatar tidak didukung. Harap unggah foto berekstensi JPG, PNG, WebP, atau AVIF.",
        };
      }

      if (avatarFile.size > 5 * 1024 * 1024) {
        return {
          success: false,
          error: "Ukuran berkas avatar melebihi batas maksimal 5 MB.",
        };
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads", "avatars");
      await mkdir(uploadDir, { recursive: true });
      const fileName = `avatar-${Date.now()}-${Math.random().toString(36).substring(2, 7)}${rawExt}`;
      const filePath = path.join(uploadDir, fileName);
      const bytes = await avatarFile.arrayBuffer();
      await writeFile(filePath, Buffer.from(bytes));
      avatarUrl = `/uploads/avatars/${fileName}`;
    }

    if (!name || !title || !bio) {
      return { success: false, error: "Nama, Gelar/Posisi, dan Bio wajib diisi." };
    }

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
          ...(cvUrl ? { cvUrl } : {}),
          email,
          phone,
          location,
          ...(githubUrl ? { githubUrl } : {}),
          ...(linkedinUrl ? { linkedinUrl } : {}),
          ...(socialLinksRaw ? { socialLinks: socialLinksRaw } : {}),
          availability: null,
          ...(socialProof ? { socialProof } : {}),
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
          availability: null,
          socialProof,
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
      "/experience",
    ]);
    return { success: true };
  } catch (error: any) {
    console.error("Update profile error:", error);
    return { success: false, error: "Gagal memperbarui profil: " + error.message };
  }
}

export async function updateAdminCredentialsAction(formData: FormData) {
  try {
    const session = await requireAdmin();

    const currentPassword = (formData.get("currentPassword") as string)?.trim();
    const newEmail = (formData.get("newEmail") as string)?.trim().toLowerCase();
    const newPassword = (formData.get("newPassword") as string)?.trim();
    const confirmPassword = (formData.get("confirmPassword") as string)?.trim();

    if (!currentPassword) {
      return { success: false, error: "Password saat ini wajib diisi untuk verifikasi keamanan." };
    }

    // Rate Limiting: Maksimal 5 percobaan verifikasi password per 15 menit
    const rateLimitKey = `update_creds:${session.userId}`;
    const rateCheck = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      const minutesLeft = Math.ceil(rateCheck.retryAfterSeconds / 60);
      return {
        success: false,
        error: `Terlalu banyak percobaan verifikasi kata sandi salah. Tindakan ditangguhkan selama ${minutesLeft} menit.`,
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
    });

    if (!user) {
      return { success: false, error: "Akun administrator tidak ditemukan." };
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      recordFailedAttempt(rateLimitKey);
      const remaining = rateCheck.remainingAttempts - 1;
      const warningText = remaining > 0 ? ` (Sisa ${remaining} kesempatan)` : "";
      return { success: false, error: `Password saat ini yang Anda masukkan salah.${warningText}` };
    }

    resetRateLimit(rateLimitKey);

    const updateData: { email?: string; password?: string } = {};

    // 1. Validasi perubahan email login
    if (newEmail && newEmail !== user.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newEmail)) {
        return { success: false, error: "Format alamat email baru tidak valid." };
      }

      const existingUser = await prisma.user.findUnique({
        where: { email: newEmail },
      });
      if (existingUser && existingUser.id !== user.id) {
        return { success: false, error: "Email tersebut sudah digunakan oleh akun lain." };
      }

      updateData.email = newEmail;
    }

    // 2. Validasi perubahan password
    if (newPassword || confirmPassword) {
      if (!newPassword || !confirmPassword) {
        return {
          success: false,
          error: "Password baru dan konfirmasi password wajib diisi jika ingin memperbarui password.",
        };
      }
      if (newPassword.length < 8) {
        return {
          success: false,
          error: "Password baru harus memiliki minimal 8 karakter.",
        };
      }
      if (newPassword !== confirmPassword) {
        return {
          success: false,
          error: "Konfirmasi password baru tidak cocok.",
        };
      }
      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    if (Object.keys(updateData).length === 0) {
      return {
        success: false,
        error: "Tidak ada perubahan email atau password yang dimasukkan.",
      };
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...updateData,
        ...(updateData.password ? { tokenVersion: { increment: 1 } } : {}),
      },
    });

    // Refresh sesi JWT jika email berubah agar tidak terputus
    if (updateData.email || updateData.password) {
      await createSession({
        userId: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
        tokenVersion: updatedUser.tokenVersion,
      });
    }

    if (updateData.password) {
      await recordAuditLog({
        action: "PASSWORD_CHANGE",
        email: updatedUser.email,
        userId: updatedUser.id,
        details: "Admin password updated; other active sessions invalidated",
      });
    }

    safeRevalidate(["/admin", "/admin/profile"]);

    return {
      success: true,
      emailUpdated: !!updateData.email,
      passwordUpdated: !!updateData.password,
      newEmail: updatedUser.email,
    };
  } catch (error: any) {
    console.error("Update credentials error:", error);
    return { success: false, error: "Gagal memperbarui kredensial: " + error.message };
  }
}

// Backwards compatibility alias
export async function changeAdminPasswordAction(formData: FormData) {
  return updateAdminCredentialsAction(formData);
}

/**
 * Memperbarui foto profil khusus akun login admin (User.avatarUrl)
 * secara terpisah agar tidak memengaruhi foto avatar portofolio publik (Profile.avatarUrl).
 */
export async function updateAdminAvatarAction(rawAvatarUrl: string | null) {
  try {
    const session = await requireAdmin();

    const trimmed = rawAvatarUrl?.trim() || null;
    const sanitized = trimmed ? sanitizeUrl(trimmed, { allowRelative: true }) : null;
    if (trimmed && !sanitized) {
      return { success: false, error: "URL foto profil admin tidak valid." };
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { avatarUrl: true },
    });

    if (!currentUser) {
      return { success: false, error: "Akun administrator tidak ditemukan." };
    }

    if (currentUser.avatarUrl && currentUser.avatarUrl !== sanitized) {
      await deleteStoredFile(currentUser.avatarUrl);
    }

    await prisma.user.update({
      where: { id: session.userId },
      data: { avatarUrl: sanitized },
    });

    safeRevalidate(["/admin", "/admin/profile"]);

    return { success: true, avatarUrl: sanitized };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Update admin avatar error:", error);
    return { success: false, error: "Gagal memperbarui foto profil login: " + msg };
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



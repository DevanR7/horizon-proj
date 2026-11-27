"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";
import { unlink } from "fs/promises";
import path from "path";

function safeRevalidate() {
  const routes = [
    "/admin/resumes",
    "/admin/profile",
    "/admin",
    "/",
    "/about",
    "/experience",
    "/certificates",
  ];
  for (const route of routes) {
    try {
      revalidatePath(route);
    } catch {
      // Ignore in non-request contexts
    }
  }
}

/**
 * Sync primary resume with Profile.cvUrl so all public download buttons
 * seamlessly download the primary active CV.
 */
async function syncPrimaryWithProfile(primaryUrl: string | null) {
  const profile = await prisma.profile.findFirst();
  if (profile) {
    await prisma.profile.update({
      where: { id: profile.id },
      data: { cvUrl: primaryUrl },
    });
  }
}

/**
 * Fetch all resume documents
 */
export async function getResumesAction() {
  try {
    await requireAdmin();
    const resumes = await (prisma as any).resume.findMany({
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    });
    return { success: true, data: resumes };
  } catch (error: any) {
    return { success: false, error: error?.message || "Gagal memuat daftar berkas CV." };
  }
}

/**
 * Create a new resume version
 */
export async function createResumeAction(formData: FormData) {
  try {
    await requireAdmin();

    const title = (formData.get("title") as string)?.trim();
    const rawFileUrl = (formData.get("fileUrl") as string)?.trim();
    const fileUrl = rawFileUrl ? sanitizeUrl(rawFileUrl, { allowRelative: true }) : null;
    const fileName = (formData.get("fileName") as string)?.trim() || "Resume.pdf";
    const fileSize = parseInt((formData.get("fileSize") as string) || "0", 10);
    const versionTag = (formData.get("versionTag") as string)?.trim() || null;
    const rawDescription = (formData.get("description") as string)?.trim() || null;
    const description = rawDescription ? sanitizeHtml(rawDescription) : null;
    const isPrimary = formData.get("isPrimary") === "true";

    if (!title) {
      return { success: false, error: "Judul / Nama Versi CV wajib diisi." };
    }
    if (!fileUrl) {
      return { success: false, error: "URL atau berkas PDF CV tidak valid." };
    }

    // Check count of existing resumes
    const count = await (prisma as any).resume.count();
    const shouldBePrimary = isPrimary || count === 0;

    // If this should be primary, demote any other primary
    if (shouldBePrimary) {
      await (prisma as any).resume.updateMany({
        where: { isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const created = await (prisma as any).resume.create({
      data: {
        title,
        fileUrl,
        fileName,
        fileSize,
        versionTag,
        description,
        isPrimary: shouldBePrimary,
      },
    });

    if (shouldBePrimary) {
      await syncPrimaryWithProfile(fileUrl);
    }

    safeRevalidate();
    return { success: true, data: created };
  } catch (error: any) {
    console.error("Create resume error:", error);
    return { success: false, error: error?.message || "Gagal menyimpan berkas CV baru." };
  }
}

/**
 * Update resume metadata or primary status
 */
export async function updateResumeAction(id: number, formData: FormData) {
  try {
    await requireAdmin();

    const title = (formData.get("title") as string)?.trim();
    const versionTag = (formData.get("versionTag") as string)?.trim() || null;
    const rawDescription = (formData.get("description") as string)?.trim() || null;
    const description = rawDescription ? sanitizeHtml(rawDescription) : null;
    const isPrimary = formData.get("isPrimary") === "true";

    if (!title) {
      return { success: false, error: "Judul / Nama Versi CV wajib diisi." };
    }

    const existing = await (prisma as any).resume.findUnique({
      where: { id },
    });
    if (!existing) {
      return { success: false, error: "Berkas CV tidak ditemukan." };
    }

    if (isPrimary && !existing.isPrimary) {
      await (prisma as any).resume.updateMany({
        where: { isPrimary: true },
        data: { isPrimary: false },
      });
      await syncPrimaryWithProfile(existing.fileUrl);
    }

    const updated = await (prisma as any).resume.update({
      where: { id },
      data: {
        title,
        versionTag,
        description,
        isPrimary,
      },
    });

    safeRevalidate();
    return { success: true, data: updated };
  } catch (error: any) {
    console.error("Update resume error:", error);
    return { success: false, error: error?.message || "Gagal memperbarui berkas CV." };
  }
}

/**
 * Set a specific resume as Primary
 */
export async function setPrimaryResumeAction(id: number) {
  try {
    await requireAdmin();

    const target = await (prisma as any).resume.findUnique({
      where: { id },
    });
    if (!target) {
      return { success: false, error: "Berkas CV tidak ditemukan." };
    }

    // Unset all others
    await (prisma as any).resume.updateMany({
      where: { isPrimary: true },
      data: { isPrimary: false },
    });

    // Set this one as primary
    await (prisma as any).resume.update({
      where: { id },
      data: { isPrimary: true },
    });

    await syncPrimaryWithProfile(target.fileUrl);

    safeRevalidate();
    return { success: true };
  } catch (error: any) {
    console.error("Set primary resume error:", error);
    return { success: false, error: error?.message || "Gagal menetapkan CV utama." };
  }
}

/**
 * Delete a resume version
 */
export async function deleteResumeAction(id: number) {
  try {
    await requireAdmin();

    const target = await (prisma as any).resume.findUnique({
      where: { id },
    });
    if (!target) {
      return { success: false, error: "Berkas CV tidak ditemukan." };
    }

    // Delete record
    await (prisma as any).resume.delete({
      where: { id },
    });

    // Delete file from disk if local path (with path traversal & prefix boundary defense)
    if (target.fileUrl && target.fileUrl.startsWith("/uploads/resumes/")) {
      try {
        const resumesRoot = path.resolve(process.cwd(), "public", "uploads", "resumes") + path.sep;
        const resolvedPath = path.resolve(process.cwd(), "public", target.fileUrl.replace(/^\//, ""));
        if (resolvedPath.startsWith(resumesRoot)) {
          await unlink(resolvedPath);
        }
      } catch (err) {
        console.warn("Could not delete file from disk:", err);
      }
    }

    // If this was the primary, promote the most recent one if available
    if (target.isPrimary) {
      const nextPrimary = await (prisma as any).resume.findFirst({
        orderBy: { createdAt: "desc" },
      });
      if (nextPrimary) {
        await (prisma as any).resume.update({
          where: { id: nextPrimary.id },
          data: { isPrimary: true },
        });
        await syncPrimaryWithProfile(nextPrimary.fileUrl);
      } else {
        await syncPrimaryWithProfile(null);
      }
    }

    safeRevalidate();
    return { success: true };
  } catch (error: any) {
    console.error("Delete resume error:", error);
    return { success: false, error: error?.message || "Gagal menghapus berkas CV." };
  }
}

/**
 * Bulk delete resume versions
 */
export async function bulkDeleteResumesAction(ids: number[]): Promise<{
  success: boolean;
  count?: number;
  error?: string;
}> {
  try {
    await requireAdmin();

    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada berkas CV yang dipilih." };
    }

    const targets = await (prisma as any).resume.findMany({
      where: { id: { in: ids } },
    });

    const deleteRes = await (prisma as any).resume.deleteMany({
      where: { id: { in: ids } },
    });

    // Clean up physical files from disk
    const resumesRoot = path.resolve(process.cwd(), "public", "uploads", "resumes") + path.sep;
    for (const target of targets) {
      if (target.fileUrl && target.fileUrl.startsWith("/uploads/resumes/")) {
        try {
          const resolvedPath = path.resolve(process.cwd(), "public", target.fileUrl.replace(/^\//, ""));
          if (resolvedPath.startsWith(resumesRoot)) {
            await unlink(resolvedPath);
          }
        } catch (err) {
          console.warn("Could not delete file from disk:", err);
        }
      }
    }

    // If any deleted resume was primary, promote next available
    const hadPrimary = targets.some((t: any) => t.isPrimary);
    if (hadPrimary) {
      const nextPrimary = await (prisma as any).resume.findFirst({
        orderBy: { createdAt: "desc" },
      });
      if (nextPrimary) {
        await (prisma as any).resume.update({
          where: { id: nextPrimary.id },
          data: { isPrimary: true },
        });
        await syncPrimaryWithProfile(nextPrimary.fileUrl);
      } else {
        await syncPrimaryWithProfile(null);
      }
    }

    safeRevalidate();
    return { success: true, count: deleteRes.count };
  } catch (error: any) {
    console.error("Bulk delete resumes error:", error);
    return { success: false, error: error?.message || "Gagal menghapus beberapa berkas CV." };
  }
}

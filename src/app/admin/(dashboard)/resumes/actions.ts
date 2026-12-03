"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";
import { deleteStoredFile } from "@/lib/storage";
import {
  bulkSetResumesActiveStatus,
  countActiveResumes,
  createResumeRecord,
  findResumeById,
  listAllResumesAdmin,
  promoteResumeAsPrimary,
  setResumeActiveStatus,
  syncPrimaryResumeInvariants,
  updateResumeRecord,
} from "@/lib/resumes-db";

function safeRevalidate() {
  const routes = [
    "/admin/resumes",
    "/admin/profile",
    "/admin",
    "/",
    "/about",
    "/experience",
    "/certificates",
    "/projects",
    "/contact",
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
 * Fetch all resume documents
 */
export async function getResumesAction() {
  try {
    await requireAdmin();
    const resumes = await listAllResumesAdmin();
    return { success: true, data: resumes };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Gagal memuat daftar berkas CV.";
    return { success: false, error: msg };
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
    const requestedPrimary = formData.get("isPrimary") === "true";
    const rawIsActive = formData.get("isActive");
    const requestedActive = rawIsActive === null ? true : rawIsActive === "true";

    if (!title) {
      return { success: false, error: "Judul / Nama Versi CV wajib diisi." };
    }
    if (!fileUrl) {
      return { success: false, error: "URL atau berkas PDF CV tidak valid." };
    }

    const activeCount = await countActiveResumes();
    const effectiveActive = requestedPrimary ? true : requestedActive;
    const shouldBePrimary = effectiveActive && (requestedPrimary || activeCount === 0);

    if (shouldBePrimary) {
      await prisma.resume.updateMany({
        where: { isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const created = await createResumeRecord({
      title,
      fileUrl,
      fileName,
      fileSize,
      versionTag,
      description,
      isActive: effectiveActive,
      isPrimary: shouldBePrimary,
    });

    await syncPrimaryResumeInvariants();
    safeRevalidate();
    return { success: true, data: created };
  } catch (error: unknown) {
    console.error("Create resume error:", error);
    const msg = error instanceof Error ? error.message : "Gagal menyimpan berkas CV baru.";
    return { success: false, error: msg };
  }
}

/**
 * Update resume metadata, active/primary status, and optionally replace the stored PDF file
 */
export async function updateResumeAction(id: number, formData: FormData) {
  try {
    await requireAdmin();

    const title = (formData.get("title") as string)?.trim();
    const versionTag = (formData.get("versionTag") as string)?.trim() || null;
    const rawDescription = (formData.get("description") as string)?.trim() || null;
    const description = rawDescription ? sanitizeHtml(rawDescription) : null;
    const requestedPrimary = formData.get("isPrimary") === "true";
    const rawIsActive = formData.get("isActive");
    const rawNewFileUrl = (formData.get("fileUrl") as string)?.trim() || "";

    if (!title) {
      return { success: false, error: "Judul / Nama Versi CV wajib diisi." };
    }

    const existing = await findResumeById(id);
    if (!existing) {
      return { success: false, error: "Berkas CV tidak ditemukan." };
    }

    let fileReplacement:
      | { fileUrl: string; fileName: string; fileSize: number }
      | undefined;

    if (rawNewFileUrl) {
      const sanitizedFileUrl = sanitizeUrl(rawNewFileUrl, { allowRelative: true });
      if (!sanitizedFileUrl) {
        return { success: false, error: "URL berkas PDF CV pengganti tidak valid." };
      }

      const rawFileName = (formData.get("fileName") as string)?.trim();
      const parsedSize = parseInt((formData.get("fileSize") as string) || "0", 10);
      fileReplacement = {
        fileUrl: sanitizedFileUrl,
        fileName: rawFileName || existing.fileName || "Resume.pdf",
        fileSize:
          Number.isFinite(parsedSize) && parsedSize >= 0
            ? parsedSize
            : existing.fileSize,
      };
    }

    const requestedActive =
      rawIsActive === null ? existing.isActive : rawIsActive === "true";
    const effectiveActive = requestedPrimary && !existing.isPrimary ? true : requestedActive;
    const effectivePrimary = effectiveActive ? requestedPrimary : false;

    if (effectivePrimary && !existing.isPrimary) {
      await prisma.resume.updateMany({
        where: { id: { not: id }, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const updated = await updateResumeRecord(id, {
      title,
      versionTag,
      description,
      isActive: effectiveActive,
      isPrimary: effectivePrimary,
      ...(fileReplacement ?? {}),
    });

    if (
      fileReplacement &&
      existing.fileUrl &&
      fileReplacement.fileUrl !== existing.fileUrl
    ) {
      await deleteStoredFile(existing.fileUrl).catch(() => null);
    }

    await syncPrimaryResumeInvariants();
    safeRevalidate();
    return { success: true, data: updated };
  } catch (error: unknown) {
    console.error("Update resume error:", error);
    const msg = error instanceof Error ? error.message : "Gagal memperbarui berkas CV.";
    return { success: false, error: msg };
  }
}

/**
 * Toggle active/inactive visibility for a single resume
 */
export async function toggleResumeActiveAction(id: number, isActive: boolean) {
  try {
    await requireAdmin();

    const target = await findResumeById(id);
    if (!target) {
      return { success: false, error: "Berkas CV tidak ditemukan." };
    }

    await setResumeActiveStatus(id, isActive);
    await syncPrimaryResumeInvariants();
    safeRevalidate();
    return { success: true };
  } catch (error: unknown) {
    console.error("Toggle resume active error:", error);
    const msg = error instanceof Error ? error.message : "Gagal mengubah status aktif CV.";
    return { success: false, error: msg };
  }
}

/**
 * Bulk activate or deactivate selected resumes
 */
export async function bulkSetResumesActiveAction(
  ids: number[],
  isActive: boolean
): Promise<{
  success: boolean;
  count?: number;
  error?: string;
}> {
  try {
    await requireAdmin();

    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada berkas CV yang dipilih." };
    }

    const count = await bulkSetResumesActiveStatus(ids, isActive);
    await syncPrimaryResumeInvariants();
    safeRevalidate();
    return { success: true, count };
  } catch (error: unknown) {
    console.error("Bulk toggle resume active error:", error);
    const msg = error instanceof Error ? error.message : "Gagal mengubah status beberapa CV.";
    return { success: false, error: msg };
  }
}

/**
 * Set a specific resume as Primary (automatically activates it if inactive)
 */
export async function setPrimaryResumeAction(id: number) {
  try {
    await requireAdmin();

    const target = await findResumeById(id);
    if (!target) {
      return { success: false, error: "Berkas CV tidak ditemukan." };
    }

    await promoteResumeAsPrimary(id);
    await syncPrimaryResumeInvariants();
    safeRevalidate();
    return { success: true };
  } catch (error: unknown) {
    console.error("Set primary resume error:", error);
    const msg = error instanceof Error ? error.message : "Gagal menetapkan CV utama.";
    return { success: false, error: msg };
  }
}

/**
 * Delete a resume version
 */
export async function deleteResumeAction(id: number) {
  try {
    await requireAdmin();

    const target = await findResumeById(id);
    if (!target) {
      return { success: false, error: "Berkas CV tidak ditemukan." };
    }

    await prisma.resume.delete({
      where: { id },
    });

    await deleteStoredFile(target.fileUrl);
    await syncPrimaryResumeInvariants();
    safeRevalidate();
    return { success: true };
  } catch (error: unknown) {
    console.error("Delete resume error:", error);
    const msg = error instanceof Error ? error.message : "Gagal menghapus berkas CV.";
    return { success: false, error: msg };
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

    const targets = await prisma.resume.findMany({
      where: { id: { in: ids } },
    });

    const deleteRes = await prisma.resume.deleteMany({
      where: { id: { in: ids } },
    });

    for (const target of targets) {
      await deleteStoredFile(target.fileUrl);
    }

    await syncPrimaryResumeInvariants();
    safeRevalidate();
    return { success: true, count: deleteRes.count };
  } catch (error: unknown) {
    console.error("Bulk delete resumes error:", error);
    const msg = error instanceof Error ? error.message : "Gagal menghapus beberapa berkas CV.";
    return { success: false, error: msg };
  }
}

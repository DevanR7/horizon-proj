"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { parseDatePrecision } from "@/lib/date-utils";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";

function safeRevalidate(paths: string[]) {
  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch (e) {
      console.warn(`revalidatePath failed for ${path}:`, e);
    }
  }
}

export async function saveCertificationAction(formData: FormData) {
  const idStr = formData.get("id") as string;
  const id = idStr ? parseInt(idStr, 10) : null;
  const rawType = (formData.get("type") as string)?.trim()?.toUpperCase();
  const validTypes = ["CERTIFICATION", "COURSE", "BOOTCAMP", "WORKSHOP"];
  const type = validTypes.includes(rawType) ? (rawType as any) : "CERTIFICATION";
  const name = (formData.get("name") as string)?.trim();
  const issuer = (formData.get("issuer") as string)?.trim();
  const category = (formData.get("category") as string)?.trim() || null;
  const issueDateStr = formData.get("issueDate") as string;
  const expiryDateStr = formData.get("expiryDate") as string;
  const doesNotExpire = formData.get("doesNotExpire") === "true" || formData.get("doesNotExpire") === "on";
  const credentialId = (formData.get("credentialId") as string)?.trim() || null;
  const rawCredentialUrl = (formData.get("credentialUrl") as string)?.trim() || null;
  const rawFileUrl = (formData.get("fileUrl") as string)?.trim() || null;
  const skills = (formData.get("skills") as string)?.trim() || null;
  const rawDescription = (formData.get("description") as string)?.trim() || null;
  const description = rawDescription ? sanitizeHtml(rawDescription) : null;
  const isFeatured = formData.get("isFeatured") === "true" || formData.get("isFeatured") === "on";

  if (!name || !issuer || !issueDateStr) {
    return {
      success: false,
      error: "Nama sertifikasi/kursus, lembaga penyelenggara, dan tanggal selesai wajib diisi.",
    };
  }

  const credentialUrl = rawCredentialUrl
    ? sanitizeUrl(rawCredentialUrl, { allowRelative: false })
    : null;
  if (rawCredentialUrl && !credentialUrl) {
    return {
      success: false,
      error: "URL verifikasi kredensial tidak valid. Gunakan protokol https:// atau http://.",
    };
  }

  const fileUrl = rawFileUrl ? sanitizeUrl(rawFileUrl, { allowRelative: true }) : null;
  if (rawFileUrl && !fileUrl) {
    return {
      success: false,
      error: "URL berkas sertifikat tidak valid.",
    };
  }

  const issueDate = parseDatePrecision(issueDateStr) || new Date(issueDateStr);
  const expiryDate = doesNotExpire || !expiryDateStr ? null : parseDatePrecision(expiryDateStr);

  try {
    await requireAdmin();
    if (id) {
      const updated = await prisma.certification.update({
        where: { id },
        data: {
          type,
          name,
          issuer,
          category,
          issueDate,
          expiryDate,
          doesNotExpire,
          credentialId,
          credentialUrl,
          fileUrl,
          skills,
          description,
          isFeatured,
        },
      });

      safeRevalidate(["/admin/certifications", `/admin/certifications/${updated.id}`, "/admin", "/", "/experience", "/certificates"]);
      return { success: true, certification: updated, id: updated.id };
    } else {
      const created = await prisma.certification.create({
        data: {
          type,
          name,
          issuer,
          category,
          issueDate,
          expiryDate,
          doesNotExpire,
          credentialId,
          credentialUrl,
          fileUrl,
          skills,
          description,
          isFeatured,
        },
      });

      safeRevalidate(["/admin/certifications", `/admin/certifications/${created.id}`, "/admin", "/", "/experience", "/certificates"]);
      return { success: true, certification: created, id: created.id };
    }
  } catch (error: any) {
    console.error("Save certification error:", error);
    return {
      success: false,
      error: "Gagal menyimpan sertifikasi: " + error.message,
    };
  }
}

export async function deleteCertificationAction(id: number) {
  try {
    await requireAdmin();
    await prisma.certification.delete({
      where: { id },
    });
    safeRevalidate(["/admin/certifications", "/admin", "/", "/experience", "/certificates"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete certification error:", error);
    return {
      success: false,
      error: "Gagal menghapus sertifikasi: " + error.message,
    };
  }
}

export async function toggleCertificationFeaturedAction(id: number, isFeatured: boolean) {
  try {
    await requireAdmin();
    await prisma.certification.update({
      where: { id },
      data: { isFeatured },
    });
    safeRevalidate(["/admin/certifications", "/admin", "/", "/experience", "/certificates"]);
    return { success: true };
  } catch (error: any) {
    console.error("Toggle certification featured error:", error);
    return {
      success: false,
      error: "Gagal mengubah status unggulan: " + error.message,
    };
  }
}

export async function duplicateCertificationAction(id: number) {
  try {
    await requireAdmin();
    const original = await prisma.certification.findUnique({
      where: { id },
    });

    if (!original) {
      return { success: false, error: "Data sertifikasi tidak ditemukan." };
    }

    const duplicated = await prisma.certification.create({
      data: {
        type: original.type,
        name: `${original.name} (Salinan)`,
        issuer: original.issuer,
        category: original.category,
        issueDate: original.issueDate,
        expiryDate: original.expiryDate,
        doesNotExpire: original.doesNotExpire,
        credentialId: original.credentialId,
        credentialUrl: original.credentialUrl,
        fileUrl: original.fileUrl,
        skills: original.skills,
        description: original.description,
        isFeatured: false,
        order: original.order + 1,
      },
    });

    safeRevalidate(["/admin/certifications", "/admin", "/", "/experience", "/certificates"]);
    return { success: true, certification: duplicated };
  } catch (error: any) {
    console.error("Duplicate certification error:", error);
    return {
      success: false,
      error: "Gagal menduplikasi sertifikasi: " + error.message,
    };
  }
}

export async function reorderCertificationsAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.certification.update({
          where: { id },
          data: { order: index },
        })
      )
    );

    safeRevalidate(["/admin/certifications", "/admin", "/", "/experience", "/certificates"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder certifications error:", error);
    return {
      success: false,
      error: "Gagal menyimpan urutan sertifikasi: " + error.message,
    };
  }
}

export async function bulkDeleteCertificationsAction(ids: number[]) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada sertifikasi yang dipilih." };
    }

    await prisma.certification.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    safeRevalidate(["/admin/certifications", "/admin", "/", "/experience", "/certificates"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk delete certifications error:", error);
    return {
      success: false,
      error: "Gagal menghapus sertifikasi terpilih: " + error.message,
    };
  }
}

export async function bulkToggleCertificationFeaturedAction(ids: number[], isFeatured: boolean) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada sertifikasi yang dipilih." };
    }

    await prisma.certification.updateMany({
      where: {
        id: { in: ids },
      },
      data: {
        isFeatured,
      },
    });

    safeRevalidate(["/admin/certifications", "/admin", "/", "/experience", "/certificates"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk toggle certification featured error:", error);
    return {
      success: false,
      error: "Gagal memperbarui status sertifikasi: " + error.message,
    };
  }
}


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

export async function saveActivityAction(formData: FormData) {
  const idStr = formData.get("id") as string;
  const id = idStr ? parseInt(idStr, 10) : null;
  const title = (formData.get("title") as string)?.trim();
  const type = (formData.get("type") as string)?.trim() || "ORGANIZATION";
  const organization = (formData.get("organization") as string)?.trim();
  const role = (formData.get("role") as string)?.trim() || null;
  const location = (formData.get("location") as string)?.trim() || null;
  const startDateStr = formData.get("startDate") as string;
  const endDateStr = formData.get("endDate") as string;
  const isCurrent = formData.get("isCurrent") === "true" || formData.get("isCurrent") === "on";
  const rawDescription = (formData.get("description") as string)?.trim() || null;
  const description = rawDescription ? sanitizeHtml(rawDescription) : null;
  const rawAttachmentUrl = (formData.get("attachmentUrl") as string)?.trim() || null;
  const attachmentName = (formData.get("attachmentName") as string)?.trim() || null;
  const skills = (formData.get("skills") as string)?.trim() || null;
  const rawLinkUrl = (formData.get("linkUrl") as string)?.trim() || null;
  const isFeatured = formData.get("isFeatured") === "true" || formData.get("isFeatured") === "on";

  if (!title || !organization || !startDateStr) {
    return {
      success: false,
      error: "Nama kegiatan / peran, institusi/organisasi, dan tanggal mulai wajib diisi.",
    };
  }

  const attachmentUrl = rawAttachmentUrl
    ? sanitizeUrl(rawAttachmentUrl, { allowRelative: true })
    : null;
  if (rawAttachmentUrl && !attachmentUrl) {
    return { success: false, error: "URL lampiran kegiatan tidak valid." };
  }

  const linkUrl = rawLinkUrl
    ? sanitizeUrl(rawLinkUrl, { allowRelative: false })
    : null;
  if (rawLinkUrl && !linkUrl) {
    return {
      success: false,
      error: "Tautan eksternal dokumentasi tidak valid. Gunakan https:// atau http://.",
    };
  }

  const startDate = parseDatePrecision(startDateStr) || new Date(startDateStr);
  const endDate = isCurrent || !endDateStr ? null : (parseDatePrecision(endDateStr) || new Date(endDateStr));

  try {
    await requireAdmin();
    if (id) {
      const updated = await prisma.activity.update({
        where: { id },
        data: {
          title,
          type,
          organization,
          role,
          location,
          startDate,
          endDate,
          isCurrent,
          description,
          attachmentUrl,
          attachmentName,
          skills,
          linkUrl,
          isFeatured,
        },
      });

      safeRevalidate(["/admin/activities", `/admin/activities/${updated.id}`, "/admin", "/", "/experience", "/activities"]);
      return { success: true, activity: updated, id: updated.id };
    } else {
      const created = await prisma.activity.create({
        data: {
          title,
          type,
          organization,
          role,
          location,
          startDate,
          endDate,
          isCurrent,
          description,
          attachmentUrl,
          attachmentName,
          skills,
          linkUrl,
          isFeatured,
        },
      });

      safeRevalidate(["/admin/activities", `/admin/activities/${created.id}`, "/admin", "/", "/experience", "/activities"]);
      return { success: true, activity: created, id: created.id };
    }
  } catch (error: any) {
    console.error("Save activity error:", error);
    return {
      success: false,
      error: "Gagal menyimpan data kegiatan: " + error.message,
    };
  }
}

export async function deleteActivityAction(id: number) {
  try {
    await requireAdmin();
    await prisma.activity.delete({
      where: { id },
    });
    safeRevalidate(["/admin/activities", "/admin", "/", "/experience", "/activities"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete activity error:", error);
    return {
      success: false,
      error: "Gagal menghapus kegiatan: " + error.message,
    };
  }
}

export async function toggleActivityCurrentAction(id: number, isCurrent: boolean) {
  try {
    await requireAdmin();
    await prisma.activity.update({
      where: { id },
      data: {
        isCurrent,
        endDate: isCurrent ? null : new Date(),
      },
    });
    safeRevalidate(["/admin/activities", "/admin", "/", "/experience", "/activities"]);
    return { success: true };
  } catch (error: any) {
    console.error("Toggle activity current error:", error);
    return {
      success: false,
      error: "Gagal mengubah status aktif: " + error.message,
    };
  }
}

export async function toggleActivityFeaturedAction(id: number, isFeatured: boolean) {
  try {
    await requireAdmin();
    await prisma.activity.update({
      where: { id },
      data: { isFeatured },
    });
    safeRevalidate(["/admin/activities", "/admin", "/", "/experience", "/activities"]);
    return { success: true };
  } catch (error: any) {
    console.error("Toggle activity featured error:", error);
    return {
      success: false,
      error: "Gagal mengubah status unggulan: " + error.message,
    };
  }
}

export async function duplicateActivityAction(id: number) {
  try {
    await requireAdmin();
    const original = await prisma.activity.findUnique({
      where: { id },
    });

    if (!original) {
      return { success: false, error: "Data kegiatan tidak ditemukan." };
    }

    const duplicated = await prisma.activity.create({
      data: {
        title: `${original.title} (Salinan)`,
        type: original.type,
        organization: original.organization,
        role: original.role,
        location: original.location,
        startDate: original.startDate,
        endDate: original.endDate,
        isCurrent: original.isCurrent,
        description: original.description,
        attachmentUrl: original.attachmentUrl,
        attachmentName: original.attachmentName,
        skills: original.skills,
        linkUrl: original.linkUrl,
        isFeatured: false,
        order: original.order + 1,
      },
    });

    safeRevalidate(["/admin/activities", "/admin", "/", "/experience", "/activities"]);
    return { success: true, activity: duplicated };
  } catch (error: any) {
    console.error("Duplicate activity error:", error);
    return {
      success: false,
      error: "Gagal menduplikasi kegiatan: " + error.message,
    };
  }
}

export async function reorderActivitiesAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.activity.update({
          where: { id },
          data: { order: index },
        })
      )
    );

    safeRevalidate(["/admin/activities", "/admin", "/", "/experience", "/activities"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder activities error:", error);
    return {
      success: false,
      error: "Gagal menyimpan urutan kegiatan: " + error.message,
    };
  }
}

export async function bulkDeleteActivitiesAction(ids: number[]) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada kegiatan yang dipilih." };
    }

    await prisma.activity.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    safeRevalidate(["/admin/activities", "/admin", "/", "/experience", "/activities"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk delete activities error:", error);
    return {
      success: false,
      error: "Gagal menghapus kegiatan terpilih: " + error.message,
    };
  }
}

export async function bulkToggleActivityCurrentAction(ids: number[], isCurrent: boolean) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada kegiatan yang dipilih." };
    }

    await prisma.activity.updateMany({
      where: {
        id: { in: ids },
      },
      data: {
        isCurrent,
        endDate: isCurrent ? null : new Date(),
      },
    });

    safeRevalidate(["/admin/activities", "/admin", "/", "/experience", "/activities"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk toggle activity current error:", error);
    return {
      success: false,
      error: "Gagal memperbarui status keaktifan kegiatan: " + error.message,
    };
  }
}

export async function bulkToggleActivityFeaturedAction(ids: number[], isFeatured: boolean) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada kegiatan yang dipilih." };
    }

    await prisma.activity.updateMany({
      where: {
        id: { in: ids },
      },
      data: {
        isFeatured,
      },
    });

    safeRevalidate(["/admin/activities", "/admin", "/", "/experience", "/activities"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk toggle activity featured error:", error);
    return {
      success: false,
      error: "Gagal memperbarui status unggulan kegiatan: " + error.message,
    };
  }
}


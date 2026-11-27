"use server";

import prisma from "@/lib/prisma";
import { ExperienceType, EmploymentType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { parseDatePrecision } from "@/lib/date-utils";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml } from "@/lib/sanitize";

export async function saveExperienceAction(formData: FormData) {
  const idStr = formData.get("id") as string;
  const id = idStr ? parseInt(idStr, 10) : null;
  const typeStr = formData.get("type") as string;
  const type = (typeStr in ExperienceType ? typeStr : ExperienceType.WORK) as ExperienceType;
  const employmentTypeStr = formData.get("employmentType") as string;
  const employmentType =
    type === ExperienceType.WORK
      ? employmentTypeStr && employmentTypeStr in EmploymentType
        ? (employmentTypeStr as EmploymentType)
        : EmploymentType.FULL_TIME
      : null;
  const position = (formData.get("position") as string)?.trim();
  const institution = (formData.get("institution") as string)?.trim();
  const location = (formData.get("location") as string)?.trim() || null;
  const startDateStr = formData.get("startDate") as string;
  const endDateStr = formData.get("endDate") as string;
  const isCurrent = formData.get("isCurrent") === "on";
  const rawDescription = (formData.get("description") as string)?.trim() || null;
  const description = rawDescription ? sanitizeHtml(rawDescription) : null;

  if (!position || !institution || !startDateStr) {
    return { success: false, error: "Posisi/Gelar, Institusi, dan Tanggal Mulai wajib diisi." };
  }

  const startDate = parseDatePrecision(startDateStr) || new Date(startDateStr);
  const endDate = isCurrent || !endDateStr ? null : (parseDatePrecision(endDateStr) || new Date(endDateStr));

  try {
    await requireAdmin();
    let saved;
    if (id) {
      saved = await prisma.experience.update({
        where: { id },
        data: {
          type,
          employmentType,
          position,
          institution,
          location,
          startDate,
          endDate,
          isCurrent,
          description,
        },
      });
    } else {
      saved = await prisma.experience.create({
        data: {
          type,
          employmentType,
          position,
          institution,
          location,
          startDate,
          endDate,
          isCurrent,
          description,
        },
      });
    }

    safeRevalidate([
      "/admin/experience",
      "/admin",
      "/",
      "/experience",
      `/admin/experience/${saved.id}`,
    ]);
    return { success: true, id: saved.id };
  } catch (error: any) {
    console.error("Save experience error:", error);
    return { success: false, error: "Gagal menyimpan pengalaman: " + error.message };
  }
}

export async function deleteExperienceAction(id: number) {
  try {
    await requireAdmin();
    await prisma.experience.delete({
      where: { id },
    });
    safeRevalidate(["/admin/experience", "/admin", "/", "/experience"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete experience error:", error);
    return { success: false, error: "Gagal menghapus pengalaman: " + error.message };
  }
}

export async function bulkDeleteExperiencesAction(ids: number[]) {
  if (!ids || ids.length === 0) {
    return { success: false, error: "Tidak ada pengalaman yang dipilih." };
  }

  try {
    await requireAdmin();
    await prisma.experience.deleteMany({
      where: { id: { in: ids } },
    });
    safeRevalidate(["/admin/experience", "/admin", "/", "/experience"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk delete experiences error:", error);
    return { success: false, error: "Gagal menghapus beberapa pengalaman: " + error.message };
  }
}

export async function bulkToggleExperienceCurrentAction(ids: number[], isCurrent: boolean) {
  if (!ids || ids.length === 0) {
    return { success: false, error: "Tidak ada pengalaman yang dipilih." };
  }

  try {
    await requireAdmin();
    await prisma.experience.updateMany({
      where: { id: { in: ids } },
      data: {
        isCurrent,
        endDate: isCurrent ? null : new Date(),
      },
    });
    safeRevalidate(["/admin/experience", "/admin", "/", "/experience"]);
    return { success: true };
  } catch (error: any) {
    console.error("Bulk toggle experience current error:", error);
    return { success: false, error: "Gagal mengubah status aktif pengalaman: " + error.message };
  }
}

export async function toggleExperienceCurrentAction(id: number, isCurrent: boolean) {
  try {
    await requireAdmin();
    await prisma.experience.update({
      where: { id },
      data: {
        isCurrent,
        endDate: isCurrent ? null : new Date(),
      },
    });
    safeRevalidate(["/admin/experience", "/admin", "/", "/experience"]);
    return { success: true };
  } catch (error: any) {
    console.error("Toggle experience current error:", error);
    return { success: false, error: "Gagal mengubah status aktif: " + error.message };
  }
}

export async function duplicateExperienceAction(id: number) {
  try {
    await requireAdmin();
    const original = await prisma.experience.findUnique({
      where: { id },
    });

    if (!original) {
      return { success: false, error: "Pengalaman asli tidak ditemukan." };
    }

    const duplicated = await prisma.experience.create({
      data: {
        type: original.type,
        employmentType: original.employmentType,
        position: `${original.position} (Salinan)`,
        institution: original.institution,
        location: original.location,
        startDate: original.startDate,
        endDate: original.endDate,
        isCurrent: original.isCurrent,
        description: original.description,
        order: original.order + 1,
      },
    });

    safeRevalidate(["/admin/experience", "/admin", "/", "/experience"]);
    return { success: true, experience: duplicated };
  } catch (error: any) {
    console.error("Duplicate experience error:", error);
    return { success: false, error: "Gagal menduplikasi pengalaman: " + error.message };
  }
}

export interface ExperienceHeaderData {
  experienceHeading?: string | null;
  experienceHeadingId?: string | null;
  experienceDesc?: string | null;
  experienceDescId?: string | null;
}

export async function updateExperienceHeaderAction(data: ExperienceHeaderData) {
  try {
    await requireAdmin();
    const safeExpDesc = data.experienceDesc?.trim()
      ? sanitizeHtml(data.experienceDesc.trim())
      : null;
    const safeExpDescId = data.experienceDescId?.trim()
      ? sanitizeHtml(data.experienceDescId.trim())
      : null;

    const profile = await prisma.profile.findFirst();
    if (profile) {
      await prisma.profile.update({
        where: { id: profile.id },
        data: {
          experienceHeading: data.experienceHeading?.trim() || null,
          experienceHeadingId: data.experienceHeadingId?.trim() || null,
          experienceDesc: safeExpDesc,
          experienceDescId: safeExpDescId,
        },
      });
    } else {
      await prisma.profile.create({
        data: {
          name: "Devan",
          title: "Full-Stack Developer",
          bio: "",
          experienceHeading: data.experienceHeading?.trim() || null,
          experienceHeadingId: data.experienceHeadingId?.trim() || null,
          experienceDesc: safeExpDesc,
          experienceDescId: safeExpDescId,
        },
      });
    }

    safeRevalidate(["/admin/experience", "/admin/profile", "/experience", "/"]);
    return { success: true };
  } catch (error: any) {
    console.error("Update experience header error:", error);
    return { success: false, error: "Gagal memperbarui header pengalaman: " + error.message };
  }
}

export async function reorderExperiencesAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.experience.update({
          where: { id },
          data: { order: index },
        })
      )
    );

    safeRevalidate(["/admin/experience", "/admin", "/", "/experience"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder experiences error:", error);
    return { success: false, error: "Gagal menyimpan urutan pengalaman: " + error.message };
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


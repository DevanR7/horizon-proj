"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml } from "@/lib/sanitize";

// --- Capability Pillars Actions ---
export async function savePillarAction(formData: FormData) {
  const idStr = formData.get("id") as string;
  const id = idStr ? parseInt(idStr, 10) : null;
  const title = (formData.get("title") as string)?.trim();
  const rawDescription = (formData.get("description") as string)?.trim();
  const description = rawDescription ? sanitizeHtml(rawDescription) : "";
  const specs = (formData.get("specs") as string)?.trim() || "";
  const iconName = (formData.get("iconName") as string)?.trim() || "Cpu";
  const orderStr = formData.get("order") as string;
  const order = orderStr ? parseInt(orderStr, 10) : 0;

  if (!title || !description) {
    return { success: false, error: "Judul dan Deskripsi Pilar wajib diisi." };
  }

  try {
    await requireAdmin();
    let savedId = id;
    if (id) {
      const updated = await prisma.capabilityPillar.update({
        where: { id },
        data: { title, description, specs, iconName, order },
      });
      savedId = updated.id;
    } else {
      const created = await prisma.capabilityPillar.create({
        data: { title, description, specs, iconName, order },
      });
      savedId = created.id;
    }

    safeRevalidate(["/admin/pillars-process", savedId ? `/admin/pillars-process/pillars/${savedId}` : "", "/about"].filter(Boolean));
    return { success: true, id: savedId };
  } catch (error: any) {
    console.error("Save pillar error:", error);
    return { success: false, error: "Gagal menyimpan pilar: " + error.message };
  }
}

export async function deletePillarAction(id: number) {
  try {
    await requireAdmin();
    await prisma.capabilityPillar.delete({ where: { id } });
    safeRevalidate(["/admin/pillars-process", "/about"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete pillar error:", error);
    return { success: false, error: "Gagal menghapus pilar: " + error.message };
  }
}

export async function duplicatePillarAction(id: number) {
  try {
    await requireAdmin();
    const original = await prisma.capabilityPillar.findUnique({ where: { id } });
    if (!original) {
      return { success: false, error: "Pilar tidak ditemukan." };
    }

    const duplicated = await prisma.capabilityPillar.create({
      data: {
        title: `${original.title} (Salinan)`,
        description: original.description,
        specs: original.specs,
        iconName: original.iconName,
        order: original.order + 1,
      },
    });

    safeRevalidate(["/admin/pillars-process", "/about"]);
    return { success: true, pillar: duplicated };
  } catch (error: any) {
    console.error("Duplicate pillar error:", error);
    return { success: false, error: "Gagal menduplikasi pilar: " + error.message };
  }
}

// --- Process Steps Actions ---
export async function saveProcessStepAction(formData: FormData) {
  const idStr = formData.get("id") as string;
  const id = idStr ? parseInt(idStr, 10) : null;
  const stepNumber = (formData.get("stepNumber") as string)?.trim() || "01";
  const title = (formData.get("title") as string)?.trim();
  const titleId = (formData.get("titleId") as string)?.trim() || null;
  const phase = (formData.get("phase") as string)?.trim() || "PHASE";
  const phaseId = (formData.get("phaseId") as string)?.trim() || null;
  const rawDescription = (formData.get("description") as string)?.trim();
  const description = rawDescription ? sanitizeHtml(rawDescription) : "";
  const rawDescriptionId = (formData.get("descriptionId") as string)?.trim() || null;
  const descriptionId = rawDescriptionId ? sanitizeHtml(rawDescriptionId) : null;
  const deliverable = (formData.get("deliverable") as string)?.trim() || "";
  const deliverableId = (formData.get("deliverableId") as string)?.trim() || null;
  const tags = (formData.get("tags") as string)?.trim() || null;
  const tagsId = (formData.get("tagsId") as string)?.trim() || null;
  const previewType = (formData.get("previewType") as string)?.trim() || "practices";
  const previewData = (formData.get("previewData") as string)?.trim() || null;
  const iconName = (formData.get("iconName") as string)?.trim() || "Search";
  const orderStr = formData.get("order") as string;
  const order = orderStr ? parseInt(orderStr, 10) : 0;

  if (!title || !description) {
    return { success: false, error: "Judul dan Deskripsi Tahapan wajib diisi." };
  }

  try {
    await requireAdmin();
    const dataPayload = {
      stepNumber,
      title,
      titleId,
      phase,
      phaseId,
      description,
      descriptionId,
      deliverable,
      deliverableId,
      tags,
      tagsId,
      previewType,
      previewData,
      iconName,
      order,
    };

    let savedId = id;
    if (id) {
      const updated = await prisma.processStep.update({
        where: { id },
        data: dataPayload,
      });
      savedId = updated.id;
    } else {
      const created = await prisma.processStep.create({
        data: dataPayload,
      });
      savedId = created.id;
    }

    safeRevalidate(["/admin/pillars-process", savedId ? `/admin/pillars-process/process/${savedId}` : "", "/process"].filter(Boolean));
    return { success: true, id: savedId };
  } catch (error: any) {
    console.error("Save process step error:", error);
    return { success: false, error: "Gagal menyimpan tahapan: " + error.message };
  }
}

export async function duplicateProcessStepAction(id: number) {
  try {
    await requireAdmin();
    const original = await prisma.processStep.findUnique({ where: { id } });
    if (!original) {
      return { success: false, error: "Tahapan tidak ditemukan." };
    }

    const duplicated = await prisma.processStep.create({
      data: {
        stepNumber: `${original.stepNumber}+`,
        title: `${original.title} (Salinan)`,
        titleId: original.titleId ? `${original.titleId} (Salinan)` : null,
        phase: original.phase,
        phaseId: original.phaseId,
        description: original.description,
        descriptionId: original.descriptionId,
        deliverable: original.deliverable,
        deliverableId: original.deliverableId,
        tags: original.tags,
        tagsId: original.tagsId,
        previewType: original.previewType,
        previewData: original.previewData,
        iconName: original.iconName,
        order: original.order + 1,
      },
    });

    safeRevalidate(["/admin/pillars-process", "/process"]);
    return { success: true, step: duplicated };
  } catch (error: any) {
    console.error("Duplicate process step error:", error);
    return { success: false, error: "Gagal menduplikasi tahapan: " + error.message };
  }
}

export async function deleteProcessStepAction(id: number) {
  try {
    await requireAdmin();
    await prisma.processStep.delete({ where: { id } });
    safeRevalidate(["/admin/pillars-process", "/process"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete process step error:", error);
    return { success: false, error: "Gagal menghapus tahapan: " + error.message };
  }
}

export async function reorderPillarsAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.capabilityPillar.update({
          where: { id },
          data: { order: index },
        })
      )
    );
    safeRevalidate(["/admin/pillars-process", "/about"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder pillars error:", error);
    return { success: false, error: "Gagal menyimpan urutan pilar: " + error.message };
  }
}

export async function reorderProcessStepsAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.processStep.update({
          where: { id },
          data: { order: index },
        })
      )
    );
    safeRevalidate(["/admin/pillars-process", "/process"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder process steps error:", error);
    return { success: false, error: "Gagal menyimpan urutan tahapan: " + error.message };
  }
}

export async function bulkDeletePillarsAction(ids: number[]) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada pilar yang dipilih." };
    }

    await prisma.capabilityPillar.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    safeRevalidate(["/admin/pillars-process", "/about"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk delete pillars error:", error);
    return {
      success: false,
      error: "Gagal menghapus pilar terpilih: " + error.message,
    };
  }
}

export async function bulkDeleteProcessStepsAction(ids: number[]) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada langkah yang dipilih." };
    }

    await prisma.processStep.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    safeRevalidate(["/admin/pillars-process", "/process"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk delete process steps error:", error);
    return {
      success: false,
      error: "Gagal menghapus tahapan proses terpilih: " + error.message,
    };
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


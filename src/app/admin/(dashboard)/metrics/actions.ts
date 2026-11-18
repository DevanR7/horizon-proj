"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export async function saveMetricAction(formData: FormData) {
  const idStr = formData.get("id") as string;
  const id = idStr ? parseInt(idStr, 10) : null;
  const label = (formData.get("label") as string)?.trim();
  const valueStr = formData.get("value") as string;
  const value = valueStr ? parseFloat(valueStr) : 0;
  const prefix = (formData.get("prefix") as string)?.trim() || null;
  const suffix = (formData.get("suffix") as string)?.trim() || null;
  const decimalsStr = formData.get("decimals") as string;
  const decimals = decimalsStr ? parseInt(decimalsStr, 10) : 0;
  const orderStr = formData.get("order") as string;
  const order = orderStr ? parseInt(orderStr, 10) : 0;
  const description = (formData.get("description") as string)?.trim() || null;
  const isFeatured =
    formData.get("isFeatured") === "true" ||
    formData.get("isFeatured") === "on" ||
    formData.get("isFeatured") === "1";

  if (!label) {
    return { success: false, error: "Label metrik wajib diisi." };
  }

  try {
    await requireAdmin();
    let savedId = id;
    if (id) {
      const updated = await prisma.metric.update({
        where: { id },
        data: {
          label,
          value,
          prefix,
          suffix,
          decimals,
          order,
          description,
          isFeatured,
        },
      });
      savedId = updated.id;
    } else {
      const created = await prisma.metric.create({
        data: {
          label,
          value,
          prefix,
          suffix,
          decimals,
          order,
          description,
          isFeatured,
        },
      });
      savedId = created.id;
    }

    safeRevalidate(["/admin/metrics", savedId ? `/admin/metrics/${savedId}` : "", "/admin", "/", "/about"].filter(Boolean));
    return { success: true, id: savedId };
  } catch (error: any) {
    console.error("Save metric error:", error);
    return { success: false, error: "Gagal menyimpan metrik: " + error.message };
  }
}

export async function toggleMetricFeaturedAction(id: number, isFeatured: boolean) {
  try {
    await requireAdmin();
    await prisma.metric.update({
      where: { id },
      data: { isFeatured },
    });
    safeRevalidate(["/admin/metrics", "/admin", "/", "/about"]);
    return { success: true };
  } catch (error: any) {
    console.error("Toggle metric featured error:", error);
    return { success: false, error: "Gagal memperbarui status aktif metrik." };
  }
}

export async function duplicateMetricAction(id: number) {
  try {
    await requireAdmin();
    const original = await prisma.metric.findUnique({
      where: { id },
    });
    if (!original) {
      return { success: false, error: "Metrik tidak ditemukan." };
    }

    const duplicated = await prisma.metric.create({
      data: {
        label: `${original.label} (Salinan)`,
        value: original.value,
        prefix: original.prefix,
        suffix: original.suffix,
        decimals: original.decimals,
        order: (original.order ?? 0) + 1,
        description: original.description,
        isFeatured: original.isFeatured ?? true,
      },
    });

    safeRevalidate(["/admin/metrics", "/admin", "/", "/about"]);
    return { success: true, metric: duplicated };
  } catch (error: any) {
    console.error("Duplicate metric error:", error);
    return { success: false, error: "Gagal menduplikasi metrik: " + error.message };
  }
}

export async function saveTelemetryAction(formData: FormData) {
  const githubUsername = (formData.get("githubUsername") as string)?.trim() || "DevanR7";
  const discordUserId = (formData.get("discordUserId") as string)?.trim() || null;
  const wakatimeUser = (formData.get("wakatimeUser") as string)?.trim() || null;

  try {
    await requireAdmin();
    const profile = await prisma.profile.findFirst();
    if (profile) {
      await prisma.profile.update({
        where: { id: profile.id },
        data: {
          githubUsername,
          discordUserId,
          wakatimeUser,
        } as any,
      });
    }

    safeRevalidate(["/admin/metrics", "/", "/about"]);
    return { success: true };
  } catch (error: any) {
    console.error("Save telemetry error:", error);
    return { success: false, error: "Gagal menyimpan konfigurasi telemetry: " + error.message };
  }
}

export async function deleteMetricAction(id: number) {
  try {
    await requireAdmin();
    await prisma.metric.delete({
      where: { id },
    });

    safeRevalidate(["/admin/metrics", "/admin", "/", "/about"]);
    return { success: true };
  } catch (error: any) {
    console.error("Delete metric error:", error);
    return { success: false, error: "Gagal menghapus metrik: " + error.message };
  }
}

export async function reorderMetricsAction(orderedIds: number[]) {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((metricId, index) =>
        prisma.metric.update({
          where: { id: metricId },
          data: { order: index },
        })
      )
    );
    safeRevalidate(["/admin/metrics", "/admin", "/", "/about"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder metrics error:", error);
    return { success: false, error: "Gagal menyimpan urutan metrik: " + error.message };
  }
}

export async function bulkDeleteMetricsAction(ids: number[]) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada metrik yang dipilih." };
    }

    await prisma.metric.deleteMany({
      where: {
        id: { in: ids },
      },
    });

    safeRevalidate(["/admin/metrics", "/admin", "/", "/about"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk delete metrics error:", error);
    return {
      success: false,
      error: "Gagal menghapus metrik terpilih: " + error.message,
    };
  }
}

export async function bulkToggleMetricFeaturedAction(ids: number[], isFeatured: boolean) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada metrik yang dipilih." };
    }

    await prisma.metric.updateMany({
      where: {
        id: { in: ids },
      },
      data: {
        isFeatured,
      },
    });

    safeRevalidate(["/admin/metrics", "/admin", "/", "/about"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("Bulk toggle metric featured error:", error);
    return {
      success: false,
      error: "Gagal memperbarui status unggulan metrik terpilih: " + error.message,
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


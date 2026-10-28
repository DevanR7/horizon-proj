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
      await prisma.$executeRawUnsafe(
        `UPDATE "Metric" 
         SET "label" = $1, "value" = $2, "prefix" = $3, "suffix" = $4, "decimals" = $5, "order" = $6, "description" = $7, "isFeatured" = $8, "updatedAt" = NOW() 
         WHERE id = $9`,
        label,
        value,
        prefix,
        suffix,
        decimals,
        order,
        description,
        isFeatured,
        id
      );
    } else {
      const rows = await prisma.$queryRawUnsafe<any[]>(
        `INSERT INTO "Metric" ("label", "value", "prefix", "suffix", "decimals", "order", "description", "isFeatured", "createdAt", "updatedAt") 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) RETURNING id`,
        label,
        value,
        prefix,
        suffix,
        decimals,
        order,
        description,
        isFeatured
      );
      if (rows && rows[0]) {
        savedId = rows[0].id;
      }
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
    await prisma.$executeRawUnsafe(
      `UPDATE "Metric" SET "isFeatured" = $1, "updatedAt" = NOW() WHERE id = $2`,
      isFeatured,
      id
    );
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
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT * FROM "Metric" WHERE id = $1`,
      id
    );
    const original = rows[0];
    if (!original) {
      return { success: false, error: "Metrik tidak ditemukan." };
    }

    const newRows = await prisma.$queryRawUnsafe<any[]>(
      `INSERT INTO "Metric" ("label", "value", "prefix", "suffix", "decimals", "order", "description", "isFeatured", "createdAt", "updatedAt") 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) RETURNING *`,
      `${original.label} (Salinan)`,
      original.value,
      original.prefix,
      original.suffix,
      original.decimals,
      (original.order ?? 0) + 1,
      original.description,
      original.isFeatured ?? true
    );

    safeRevalidate(["/admin/metrics", "/admin", "/", "/about"]);
    return { success: true, metric: newRows[0] };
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
    await prisma.$executeRawUnsafe(`DELETE FROM "Metric" WHERE id = $1`, id);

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
      orderedIds.map((id, index) =>
        prisma.$executeRawUnsafe(
          `UPDATE "Metric" SET "order" = $1, "updatedAt" = NOW() WHERE id = $2`,
          index,
          id
        )
      )
    );
    safeRevalidate(["/admin/metrics", "/admin", "/", "/about"]);
    return { success: true };
  } catch (error: any) {
    console.error("Reorder metrics error:", error);
    return { success: false, error: "Gagal menyimpan urutan metrik: " + error.message };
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


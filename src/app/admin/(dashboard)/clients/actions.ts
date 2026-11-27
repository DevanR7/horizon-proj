"use server";

import prisma, { withPrismaRetry } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { PartnerItem, PartnerType } from "./types";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml, sanitizeUrl, validateAndSanitizeSvg } from "@/lib/sanitize";

function safeRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // Ignored during testing or non-request contexts
    }
  }
}

function parseDateInput(value: string | null | undefined): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  return isNaN(d.getTime()) ? null : d;
}

export async function savePartnerAction(formData: FormData): Promise<{
  success: boolean;
  partner?: PartnerItem;
  error?: string;
}> {
  try {
    await requireAdmin();

    const idStr = formData.get("id") as string;
    const id = idStr ? parseInt(idStr, 10) : null;
    const name = (formData.get("name") as string)?.trim();
    const type = ((formData.get("type") as string)?.trim() || "CLIENT") as PartnerType;
    const industry = (formData.get("industry") as string)?.trim() || null;
    const rawWebsiteUrl = (formData.get("websiteUrl") as string)?.trim() || null;
    const websiteUrl = rawWebsiteUrl
      ? sanitizeUrl(rawWebsiteUrl, { allowRelative: false })
      : null;
    if (rawWebsiteUrl && !websiteUrl) {
      return {
        success: false,
        error: "URL website klien tidak valid. Gunakan protokol https:// atau http://.",
      };
    }

    const projectScope = (formData.get("projectScope") as string)?.trim() || null;
    const rawDescription = (formData.get("description") as string)?.trim() || null;
    const description = rawDescription ? sanitizeHtml(rawDescription) : null;
    const rawLogoUrl = (formData.get("logoUrl") as string)?.trim() || null;
    let logoUrl =
      rawLogoUrl && !rawLogoUrl.startsWith("blob:")
        ? sanitizeUrl(rawLogoUrl, { allowRelative: true })
        : rawLogoUrl;
    if (rawLogoUrl && !rawLogoUrl.startsWith("blob:") && !logoUrl) {
      return {
        success: false,
        error: "URL logo klien tidak valid.",
      };
    }
    const orderStr = formData.get("order") as string;
    const order = orderStr ? parseInt(orderStr, 10) : 0;
    const isFeatured =
      formData.get("isFeatured") === "true" || formData.get("isFeatured") === "on";

    const startDate = parseDateInput(formData.get("startDate") as string);
    const endDate = parseDateInput(formData.get("endDate") as string);

    // Handle uploaded logo file safely with strict size & MIME validation
    const logoFile = formData.get("logoFile") as File | null;
    if (logoFile && logoFile.size > 0 && logoFile.name && (!logoUrl || logoUrl.startsWith("blob:"))) {
      const allowedLogoExtensions = [".svg", ".png", ".webp", ".jpg", ".jpeg", ".avif"];
      const allowedMimes = ["image/svg+xml", "image/png", "image/webp", "image/jpeg", "image/avif"];
      const rawExt = path.extname(logoFile.name).toLowerCase();

      if (!allowedLogoExtensions.includes(rawExt) || !allowedMimes.includes(logoFile.type)) {
        return {
          success: false,
          error: "Format berkas logo tidak didukung. Harap unggah format SVG, PNG, WebP, atau JPG.",
        };
      }

      if (logoFile.size > 5 * 1024 * 1024) {
        return {
          success: false,
          error: "Ukuran berkas logo melebihi batas maksimal 5 MB.",
        };
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads", "clients");
      await mkdir(uploadDir, { recursive: true });
      const sanitizedBase = name
        ? name.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").slice(0, 20)
        : "client";
      const fileName = `${sanitizedBase}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}${rawExt}`;
      const filePath = path.join(uploadDir, fileName);
      const bytes = await logoFile.arrayBuffer();
      let buffer = Buffer.from(bytes);

      if (rawExt === ".svg" || logoFile.type === "image/svg+xml") {
        const svgResult = validateAndSanitizeSvg(buffer.toString("utf-8"));
        if (!svgResult.isValid) {
          return {
            success: false,
            error: svgResult.error || "Berkas logo SVG tidak valid atau berisiko keamanan (XSS).",
          };
        }
        buffer = Buffer.from(svgResult.sanitized, "utf-8");
      }

      await writeFile(filePath, buffer);
      logoUrl = `/uploads/clients/${fileName}`;
    }

    if (!name) {
      return { success: false, error: "Nama klien atau entitas wajib diisi." };
    }

    const data = {
      name,
      type,
      industry,
      websiteUrl,
      projectScope,
      description,
      logoUrl,
      order,
      isFeatured,
      startDate,
      endDate,
    };

    let partner: any;

    if (id) {
      partner = await withPrismaRetry(() =>
        prisma.partner.update({
          where: { id },
          data,
        })
      );
    } else {
      partner = await withPrismaRetry(() =>
        prisma.partner.create({
          data,
        })
      );
    }

    safeRevalidate(["/admin/clients", "/about", "/"]);
    return { success: true, partner };
  } catch (err: any) {
    console.error("Save partner error:", err);
    return {
      success: false,
      error: err.message || "Gagal menyimpan data klien / partner.",
    };
  }
}

export async function deletePartnerAction(id: number): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await requireAdmin();
    await withPrismaRetry(() =>
      prisma.partner.delete({
        where: { id },
      })
    );
    safeRevalidate(["/admin/clients", "/about", "/"]);
    return { success: true };
  } catch (err: any) {
    console.error("Delete partner error:", err);
    return {
      success: false,
      error: err.message || "Gagal menghapus data klien / partner.",
    };
  }
}

export async function togglePartnerFeaturedAction(
  id: number,
  isFeatured: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();
    await withPrismaRetry(() =>
      prisma.partner.update({
        where: { id },
        data: { isFeatured },
      })
    );
    safeRevalidate(["/admin/clients", "/about", "/"]);
    return { success: true };
  } catch (err: any) {
    console.error("Toggle featured partner error:", err);
    return { success: false, error: "Gagal memperbarui status tayang showcase." };
  }
}

export async function duplicatePartnerAction(id: number): Promise<{
  success: boolean;
  partner?: PartnerItem;
  error?: string;
}> {
  try {
    await requireAdmin();
    const existing = await withPrismaRetry(() =>
      prisma.partner.findUnique({
        where: { id },
      })
    );

    if (!existing) {
      return { success: false, error: "Data klien tidak ditemukan." };
    }

    const duplicated = await withPrismaRetry(() =>
      prisma.partner.create({
        data: {
          name: `${existing.name} (Salinan)`,
          type: existing.type,
          industry: existing.industry,
          websiteUrl: existing.websiteUrl,
          projectScope: existing.projectScope,
          description: existing.description,
          logoUrl: existing.logoUrl,
          order: existing.order + 1,
          isFeatured: false, // Default tidak featured agar bisa ditinjau dahulu
          startDate: existing.startDate,
          endDate: existing.endDate,
        },
      })
    );

    safeRevalidate(["/admin/clients", "/about", "/"]);
    return { success: true, partner: duplicated as unknown as PartnerItem };
  } catch (err: any) {
    console.error("Duplicate partner error:", err);
    return { success: false, error: "Gagal menduplikasi data klien." };
  }
}

export async function reorderPartnersAction(
  items: { id: number; order: number }[]
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();
    await withPrismaRetry(async () => {
      for (const item of items) {
        await prisma.partner.update({
          where: { id: item.id },
          data: { order: item.order },
        });
      }
    });
    safeRevalidate(["/admin/clients", "/about", "/"]);
    return { success: true };
  } catch (err: any) {
    console.error("Reorder partners error:", err);
    return { success: false, error: "Gagal mengurutkan urutan klien." };
  }
}

export async function bulkTogglePartnerFeaturedAction(
  ids: number[],
  isFeatured: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();
    await withPrismaRetry(() =>
      prisma.partner.updateMany({
        where: { id: { in: ids } },
        data: { isFeatured },
      })
    );
    safeRevalidate(["/admin/clients", "/about", "/"]);
    return { success: true };
  } catch (err: any) {
    console.error("Bulk toggle featured error:", err);
    return { success: false, error: "Gagal memperbarui status tayang massal." };
  }
}

export async function bulkDeletePartnersAction(
  ids: number[]
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();
    await withPrismaRetry(() =>
      prisma.partner.deleteMany({
        where: { id: { in: ids } },
      })
    );
    safeRevalidate(["/admin/clients", "/about", "/"]);
    return { success: true };
  } catch (err: any) {
    console.error("Bulk delete partners error:", err);
    return { success: false, error: "Gagal menghapus beberapa klien." };
  }
}

export async function toggleClientsSectionVisibilityAction(
  visible: boolean
): Promise<{ success: boolean; isVisible?: boolean; error?: string }> {
  try {
    await requireAdmin();
    await withPrismaRetry(() =>
      prisma.pageHeader.upsert({
        where: { pageKey: "about" },
        update: { badge: visible ? "visible" : "hidden" },
        create: { pageKey: "about", badge: visible ? "visible" : "hidden" },
      })
    );
    safeRevalidate(["/admin/clients", "/about", "/"]);
    return { success: true, isVisible: visible };
  } catch (err: any) {
    console.error("Toggle clients section visibility error:", err);
    return {
      success: false,
      error: err.message || "Gagal mengubah status visibilitas section klien.",
    };
  }
}


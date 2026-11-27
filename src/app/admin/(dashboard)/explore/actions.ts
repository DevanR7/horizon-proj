"use server";

import prisma, { withPrismaRetry } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml, sanitizeUrl } from "@/lib/sanitize";
import { ExploreCardItem } from "./types";

function safeRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
      revalidatePath(p, "page");
      revalidatePath(p, "layout");
    } catch {
      // Ignored in non-request contexts
    }
  }
}

export async function saveExploreCardAction(formData: FormData): Promise<{
  success: boolean;
  card?: ExploreCardItem;
  error?: string;
}> {
  try {
    await requireAdmin();

    const idStr = formData.get("id") as string;
    const id = idStr ? parseInt(idStr, 10) : null;
    const title = (formData.get("title") as string)?.trim();
    const titleId = (formData.get("titleId") as string)?.trim() || null;
    const rawDescription = (formData.get("description") as string)?.trim();
    const description = rawDescription ? sanitizeHtml(rawDescription) : "";
    const rawDescriptionId = (formData.get("descriptionId") as string)?.trim() || null;
    const descriptionId = rawDescriptionId ? sanitizeHtml(rawDescriptionId) : null;
    const rawHref = (formData.get("href") as string)?.trim();
    const href = rawHref
      ? sanitizeUrl(rawHref, { allowRelative: true, allowHash: true })
      : null;
    const iconName = (formData.get("iconName") as string)?.trim() || "Cpu";
    const badgeText = (formData.get("badgeText") as string)?.trim() || null;
    const badgeTextId = (formData.get("badgeTextId") as string)?.trim() || null;
    const buttonText = (formData.get("buttonText") as string)?.trim() || "Explore";
    const buttonTextId = (formData.get("buttonTextId") as string)?.trim() || "Jelajahi";
    const glowColor = (formData.get("glowColor") as string)?.trim() || "rgba(14, 165, 233, 0.25)";
    const orderStr = formData.get("order") as string;
    const order = orderStr ? parseInt(orderStr, 10) : 0;
    const isActive = formData.get("isActive") === "true" || formData.get("isActive") === "on";

    if (!title || !description || !rawHref) {
      return {
        success: false,
        error: "Judul, deskripsi, dan URL target rute wajib diisi.",
      };
    }

    if (!href) {
      return {
        success: false,
        error: "Target rute URL tidak aman atau tidak valid. Gunakan rute internal (misal /about) atau https://.",
      };
    }

    let savedCard: any;

    if (id) {
      savedCard = await withPrismaRetry(() =>
        prisma.exploreCard.update({
          where: { id },
          data: {
            title,
            titleId,
            description,
            descriptionId,
            href,
            iconName,
            badgeText,
            badgeTextId,
            buttonText,
            buttonTextId,
            glowColor,
            order,
            isActive,
          },
        })
      );
    } else {
      savedCard = await withPrismaRetry(() =>
        prisma.exploreCard.create({
          data: {
            title,
            titleId,
            description,
            descriptionId,
            href,
            iconName,
            badgeText,
            badgeTextId,
            buttonText,
            buttonTextId,
            glowColor,
            order,
            isActive,
          },
        })
      );
    }

    safeRevalidate(["/", "/admin/explore"]);
    return { success: true, card: savedCard };
  } catch (error: any) {
    console.error("[saveExploreCardAction] Error:", error);
    return { success: false, error: error?.message || "Gagal menyimpan kartu eksplorasi." };
  }
}

export async function deleteExploreCardAction(id: number): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await requireAdmin();

    await withPrismaRetry(() =>
      prisma.exploreCard.delete({
        where: { id },
      })
    );

    safeRevalidate(["/", "/admin/explore"]);
    return { success: true };
  } catch (error: any) {
    console.error("[deleteExploreCardAction] Error:", error);
    return { success: false, error: error?.message || "Gagal menghapus kartu." };
  }
}

export async function toggleActiveExploreCardAction(id: number): Promise<{
  success: boolean;
  isActive?: boolean;
  error?: string;
}> {
  try {
    await requireAdmin();

    const existing = await withPrismaRetry(() =>
      prisma.exploreCard.findUnique({
        where: { id },
        select: { isActive: true },
      })
    );

    if (!existing) {
      return { success: false, error: "Kartu tidak ditemukan." };
    }

    const updated = await withPrismaRetry(() =>
      prisma.exploreCard.update({
        where: { id },
        data: { isActive: !existing.isActive },
        select: { isActive: true },
      })
    );

    safeRevalidate(["/", "/admin/explore"]);
    return { success: true, isActive: updated.isActive };
  } catch (error: any) {
    console.error("[toggleActiveExploreCardAction] Error:", error);
    return { success: false, error: error?.message || "Gagal mengubah status aktif." };
  }
}

export async function reorderExploreCardsAction(
  items: { id: number; order: number }[]
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();

    await withPrismaRetry(() =>
      prisma.$transaction(
        items.map((item) =>
          prisma.exploreCard.update({
            where: { id: item.id },
            data: { order: item.order },
          })
        )
      )
    );

    safeRevalidate(["/", "/admin/explore"]);
    return { success: true };
  } catch (error: any) {
    console.error("[reorderExploreCardsAction] Error:", error);
    return { success: false, error: error?.message || "Gagal memperbarui urutan." };
  }
}

export async function bulkDeleteExploreCardsAction(ids: number[]) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada kartu yang dipilih." };
    }

    await withPrismaRetry(() =>
      prisma.exploreCard.deleteMany({
        where: { id: { in: ids } },
      })
    );

    safeRevalidate(["/", "/admin/explore"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("[bulkDeleteExploreCardsAction] Error:", error);
    return { success: false, error: error?.message || "Gagal menghapus kartu terpilih." };
  }
}

export async function bulkToggleActiveExploreCardsAction(ids: number[], isActive: boolean) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada kartu yang dipilih." };
    }

    await withPrismaRetry(() =>
      prisma.exploreCard.updateMany({
        where: { id: { in: ids } },
        data: { isActive },
      })
    );

    safeRevalidate(["/", "/admin/explore"]);
    return { success: true, count: ids.length };
  } catch (error: any) {
    console.error("[bulkToggleActiveExploreCardsAction] Error:", error);
    return { success: false, error: error?.message || "Gagal mengubah status aktif massal." };
  }
}

export async function seedDefaultExploreCardsAction(): Promise<{
  success: boolean;
  count?: number;
  cards?: ExploreCardItem[];
  error?: string;
}> {
  try {
    await requireAdmin();

    const existingCount = await withPrismaRetry(() => prisma.exploreCard.count());
    if (existingCount > 0) {
      return { success: false, error: "Data kartu eksplorasi sudah ada di database." };
    }

    const defaults = [
      {
        title: "About & Ethos",
        titleId: "Etos Arsitektur & Profil",
        description: "Work philosophy, systems thinking, and multidisciplinary capability pillars.",
        descriptionId: "Filosofi kerja, pola pikir sistemik, dan pilar kapabilitas multidisiplin.",
        href: "/about",
        iconName: "Cpu",
        badgeText: "Philosophy",
        badgeTextId: "Filosofi",
        buttonText: "Read Narrative",
        buttonTextId: "Baca Narasi",
        glowColor: "rgba(14, 165, 233, 0.25)",
        order: 1,
        isActive: true,
      },
      {
        title: "Process & Flow",
        titleId: "Alur & Metodologi",
        description: "4-stage execution cycle: discovery & scoping, strategic design, verified delivery, and measurable growth.",
        descriptionId: "Siklus eksekusi 4 tahap: penjajakan, perancangan arsitektur, implementasi teruji, dan pertumbuhan.",
        href: "/about#process",
        iconName: "ShieldCheck",
        badgeText: "Methodology",
        badgeTextId: "Metodologi",
        buttonText: "View Process",
        buttonTextId: "Lihat Proses",
        glowColor: "rgba(14, 165, 233, 0.25)",
        order: 2,
        isActive: true,
      },
      {
        title: "Case Studies",
        titleId: "Studi Kasus Proyek",
        description: "Production web systems, digital marketing campaigns, and creative showcase.",
        descriptionId: "Aplikasi web produksi, sistem informasi terdistribusi, dan portofolio rekayasa.",
        href: "/projects",
        iconName: "Layers",
        badgeText: "Exhibition",
        badgeTextId: "Pameran",
        buttonText: "View Projects",
        buttonTextId: "Lihat Proyek",
        glowColor: "rgba(16, 185, 129, 0.25)",
        order: 3,
        isActive: true,
      },
      {
        title: "Track Record",
        titleId: "Rekam Jejak Karier",
        description: "Professional engineering trajectory, strategic responsibilities, and leadership impact.",
        descriptionId: "Lintasan karier profesional, tanggung jawab strategis, dan dampak kepemimpinan.",
        href: "/experience",
        iconName: "BriefcaseBusiness",
        badgeText: "Chronology",
        badgeTextId: "Kronologi",
        buttonText: "View Experience",
        buttonTextId: "Lihat Pengalaman",
        glowColor: "rgba(245, 158, 11, 0.25)",
        order: 4,
        isActive: true,
      },
      {
        title: "Certifications & Honors",
        titleId: "Sertifikasi & Lisensi",
        description: "Verified cloud engineering credentials, technical certifications, and specialized accreditations.",
        descriptionId: "Kredensial rekayasa cloud terverifikasi, sertifikasi kompetensi, dan akreditasi keahlian.",
        href: "/certificates",
        iconName: "Award",
        badgeText: "Credentials",
        badgeTextId: "Kredensial",
        buttonText: "View Certifications",
        buttonTextId: "Lihat Sertifikasi",
        glowColor: "rgba(56, 189, 248, 0.25)",
        order: 5,
        isActive: true,
      },
      {
        title: "Activity & Leadership",
        titleId: "Kegiatan & Kepemimpinan",
        description: "Governance footprints, technical community initiatives, keynote symposia, and committee leadership.",
        descriptionId: "Jejak kepengurusan organisasi, inisiatif komunitas teknologi, dan kepanitiaan.",
        href: "/activities",
        iconName: "Users",
        badgeText: "Leadership",
        badgeTextId: "Kepemimpinan",
        buttonText: "View Activities",
        buttonTextId: "Lihat Aktivitas",
        glowColor: "rgba(168, 85, 247, 0.25)",
        order: 6,
        isActive: true,
      },
    ];

    await withPrismaRetry(() =>
      prisma.exploreCard.createMany({
        data: defaults,
      })
    );

    const createdCards = await withPrismaRetry(() =>
      prisma.exploreCard.findMany({
        orderBy: { order: "asc" },
      })
    );

    safeRevalidate(["/", "/admin/explore"]);
    return {
      success: true,
      count: defaults.length,
      cards: createdCards as ExploreCardItem[],
    };
  } catch (error: any) {
    console.error("[seedDefaultExploreCardsAction] Error:", error);
    return { success: false, error: error?.message || "Gagal memuat kartu default." };
  }
}

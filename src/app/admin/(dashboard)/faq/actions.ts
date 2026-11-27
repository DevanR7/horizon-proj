"use server";

import prisma, { withPrismaRetry } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml } from "@/lib/sanitize";
import { FaqItemDTO } from "./types";
import {
  CONTACT_ACCORDION_FAQ_EN,
  CONTACT_ACCORDION_FAQ_ID,
  COLLABORATION_POLICY_EN,
  COLLABORATION_POLICY_ID,
} from "@/app/contact/constants";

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

export async function saveFaqAction(formData: FormData): Promise<{
  success: boolean;
  faq?: FaqItemDTO;
  error?: string;
}> {
  try {
    await requireAdmin();

    const idStr = formData.get("id") as string;
    const id = idStr ? parseInt(idStr, 10) : null;
    const question = (formData.get("question") as string)?.trim();
    const questionId = (formData.get("questionId") as string)?.trim() || null;
    const rawAnswer = (formData.get("answer") as string)?.trim();
    const answer = rawAnswer ? sanitizeHtml(rawAnswer) : "";
    const rawAnswerId = (formData.get("answerId") as string)?.trim() || null;
    const answerId = rawAnswerId ? sanitizeHtml(rawAnswerId) : null;
    const category = (formData.get("category") as string)?.trim() || "General";
    const orderStr = formData.get("order") as string;
    const order = orderStr ? parseInt(orderStr, 10) : 0;
    const isPublished = formData.get("isPublished") === "true" || formData.get("isPublished") === "on";

    if (!question || !answer) {
      return {
        success: false,
        error: "Pertanyaan dan jawaban wajib diisi.",
      };
    }

    let saved: any;

    if (id) {
      saved = await withPrismaRetry(() =>
        prisma.faqItem.update({
          where: { id },
          data: {
            question,
            questionId,
            answer,
            answerId,
            category,
            order,
            isPublished,
          },
        })
      );
    } else {
      saved = await withPrismaRetry(() =>
        prisma.faqItem.create({
          data: {
            question,
            questionId,
            answer,
            answerId,
            category,
            order,
            isPublished,
          },
        })
      );
    }

    safeRevalidate(["/contact", "/admin/faq"]);
    return { success: true, faq: saved };
  } catch (error: any) {
    console.error("[saveFaqAction] Error:", error);
    return { success: false, error: error?.message || "Gagal menyimpan item FAQ." };
  }
}

export async function deleteFaqAction(id: number): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    await requireAdmin();

    await withPrismaRetry(() =>
      prisma.faqItem.delete({
        where: { id },
      })
    );

    safeRevalidate(["/contact", "/admin/faq"]);
    return { success: true };
  } catch (error: any) {
    console.error("[deleteFaqAction] Error:", error);
    return { success: false, error: error?.message || "Gagal menghapus item FAQ." };
  }
}

export async function bulkDeleteFaqsAction(ids: number[]): Promise<{
  success: boolean;
  deletedCount?: number;
  error?: string;
}> {
  try {
    await requireAdmin();

    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada data yang dipilih." };
    }

    const result = await withPrismaRetry(() =>
      prisma.faqItem.deleteMany({
        where: { id: { in: ids } },
      })
    );

    safeRevalidate(["/contact", "/admin/faq"]);
    return { success: true, deletedCount: result.count };
  } catch (error: any) {
    console.error("[bulkDeleteFaqsAction] Error:", error);
    return { success: false, error: error?.message || "Gagal menghapus beberapa item FAQ." };
  }
}

export async function bulkTogglePublishFaqsAction(
  ids: number[],
  isPublished: boolean
): Promise<{
  success: boolean;
  updatedCount?: number;
  error?: string;
}> {
  try {
    await requireAdmin();

    if (!ids || ids.length === 0) {
      return { success: false, error: "Tidak ada data yang dipilih." };
    }

    const result = await withPrismaRetry(() =>
      prisma.faqItem.updateMany({
        where: { id: { in: ids } },
        data: { isPublished },
      })
    );

    safeRevalidate(["/contact", "/admin/faq"]);
    return { success: true, updatedCount: result.count };
  } catch (error: any) {
    console.error("[bulkTogglePublishFaqsAction] Error:", error);
    return { success: false, error: error?.message || "Gagal memperbarui status publikasi FAQ." };
  }
}

export async function togglePublishFaqAction(id: number): Promise<{
  success: boolean;
  isPublished?: boolean;
  error?: string;
}> {
  try {
    await requireAdmin();

    const existing = await withPrismaRetry(() =>
      prisma.faqItem.findUnique({
        where: { id },
        select: { isPublished: true },
      })
    );

    if (!existing) {
      return { success: false, error: "Item FAQ tidak ditemukan." };
    }

    const updated = await withPrismaRetry(() =>
      prisma.faqItem.update({
        where: { id },
        data: { isPublished: !existing.isPublished },
        select: { isPublished: true },
      })
    );

    safeRevalidate(["/contact", "/admin/faq"]);
    return { success: true, isPublished: updated.isPublished };
  } catch (error: any) {
    console.error("[togglePublishFaqAction] Error:", error);
    return { success: false, error: error?.message || "Gagal mengubah status publikasi." };
  }
}

export async function reorderFaqsAction(
  items: { id: number; order: number }[]
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();

    await withPrismaRetry(() =>
      prisma.$transaction(
        items.map((item) =>
          prisma.faqItem.update({
            where: { id: item.id },
            data: { order: item.order },
          })
        )
      )
    );

    safeRevalidate(["/contact", "/admin/faq"]);
    return { success: true };
  } catch (error: any) {
    console.error("[reorderFaqsAction] Error:", error);
    return { success: false, error: error?.message || "Gagal memperbarui urutan." };
  }
}

export async function seedDefaultFaqsAction(): Promise<{
  success: boolean;
  count?: number;
  faqs?: FaqItemDTO[];
  error?: string;
}> {
  try {
    await requireAdmin();

    const count = await withPrismaRetry(() => prisma.faqItem.count());
    if (count > 0) {
      return { success: false, error: "Data FAQ sudah ada di database." };
    }

    const itemsToCreate = CONTACT_ACCORDION_FAQ_EN.map((en, idx) => {
      const idMatch = CONTACT_ACCORDION_FAQ_ID[idx];
      return {
        question: en.question,
        questionId: idMatch?.question || en.question,
        answer: en.answer,
        answerId: idMatch?.answer || en.answer,
        category: "Collaboration",
        order: idx + 1,
        isPublished: true,
      };
    });

    await withPrismaRetry(() =>
      prisma.faqItem.createMany({
        data: itemsToCreate,
      })
    );

    const createdFaqs = await withPrismaRetry(() =>
      prisma.faqItem.findMany({
        orderBy: { order: "asc" },
      })
    );

    safeRevalidate(["/contact", "/admin/faq"]);
    return { success: true, count: itemsToCreate.length, faqs: createdFaqs as FaqItemDTO[] };
  } catch (error: any) {
    console.error("[seedDefaultFaqsAction] Error:", error);
    return { success: false, error: error?.message || "Gagal memuat default FAQ." };
  }
}

export async function seedDefaultPoliciesAction(): Promise<{
  success: boolean;
  count?: number;
  items?: FaqItemDTO[];
  error?: string;
}> {
  try {
    await requireAdmin();

    const existingCount = await withPrismaRetry(() =>
      prisma.faqItem.count({ where: { category: "Policy" } })
    );
    if (existingCount > 0) {
      return { success: false, error: "Data panduan komunikasi sudah ada di database." };
    }

    const itemsToCreate = COLLABORATION_POLICY_EN.map((en, idx) => {
      const idMatch = COLLABORATION_POLICY_ID[idx];
      return {
        question: en.title,
        questionId: idMatch?.title || en.title,
        answer: en.desc,
        answerId: idMatch?.desc || en.desc,
        category: "Policy",
        order: idx + 1,
        isPublished: true,
      };
    });

    await withPrismaRetry(() =>
      prisma.faqItem.createMany({
        data: itemsToCreate,
      })
    );

    const createdItems = await withPrismaRetry(() =>
      prisma.faqItem.findMany({
        where: { category: "Policy" },
        orderBy: { order: "asc" },
      })
    );

    safeRevalidate(["/contact", "/admin/faq"]);
    return {
      success: true,
      count: itemsToCreate.length,
      items: createdItems as FaqItemDTO[],
    };
  } catch (error: any) {
    console.error("[seedDefaultPoliciesAction] Error:", error);
    return { success: false, error: error?.message || "Gagal memuat default panduan." };
  }
}

import { Metadata } from "next";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { FaqClient } from "./FaqClient";
import { FaqItemDTO } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manajemen FAQ & Kolaborasi | Horizon Admin",
  description: "Kelola pertanyaan dan jawaban tanya-jawab pada halaman kontak publik.",
};

export default async function FaqAdminPage() {
  let faqs: FaqItemDTO[] = [];
  try {
    const rawFaqs = await withPrismaRetry(() =>
      prisma.faqItem.findMany({
        orderBy: { order: "asc" },
      })
    );
    faqs = rawFaqs as unknown as FaqItemDTO[];
  } catch (err) {
    console.error("[FaqAdminPage] Failed to fetch faqs:", err);
    faqs = [];
  }

  return <FaqClient initialFaqs={faqs} />;
}

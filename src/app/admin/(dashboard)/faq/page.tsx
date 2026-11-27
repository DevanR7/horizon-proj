import { Metadata } from "next";
import prisma from "@/lib/prisma";
import { FaqClient } from "./FaqClient";
import { FaqItemDTO } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manajemen FAQ & Kolaborasi | Horizon Admin",
  description: "Kelola pertanyaan dan jawaban tanya-jawab pada halaman kontak publik.",
};

export default async function FaqAdminPage() {
  const rawFaqs = await prisma.faqItem.findMany({
    orderBy: { order: "asc" },
  });
  const faqs = rawFaqs as unknown as FaqItemDTO[];

  return <FaqClient initialFaqs={faqs} />;
}

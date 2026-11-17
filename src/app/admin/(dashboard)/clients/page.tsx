import type { Metadata } from "next";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { ClientsClient } from "./ClientsClient";
import { PartnerItem } from "./types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Klien & Mitra Kolaborasi | Horizon Admin",
  description: "Kelola daftar klien nyata, partner strategis, logo instansi, dan cakupan proyek.",
};

export default async function AdminClientsPage() {
  let partners: PartnerItem[] = [];
  try {
    const rawPartners = await withPrismaRetry(() =>
      prisma.partner.findMany({
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      })
    );
    partners = rawPartners as unknown as PartnerItem[];
  } catch (err) {
    console.error("Failed to fetch partners:", err);
    partners = [];
  }

  return <ClientsClient initialPartners={partners} />;
}

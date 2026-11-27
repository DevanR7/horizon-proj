import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { ClientsClient } from "./ClientsClient";
import { PartnerItem } from "./types";
import { getPageHeader } from "@/lib/page-headers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Klien & Mitra Kolaborasi | Horizon Admin",
  description: "Kelola daftar klien nyata, partner strategis, logo instansi, dan cakupan proyek.",
};

export default async function AdminClientsPage() {
  const [rawPartners, aboutHeader] = await Promise.all([
    prisma.partner.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
    getPageHeader("about"),
  ]);

  const partners = rawPartners as unknown as PartnerItem[];
  const isSectionVisible = aboutHeader?.badge !== "hidden";

  return (
    <ClientsClient
      initialPartners={partners}
      initialSectionVisible={isSectionVisible}
    />
  );
}

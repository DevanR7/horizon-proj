import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { ActivitiesClient } from "./ActivitiesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kegiatan & Organisasi Kampus",
  description: "Kelola riwayat kepengurusan organisasi mahasiswa, kepanitiaan event kampus, dan dokumen bukti di Horizon Admin.",
};

export default async function AdminActivitiesPage() {
  const activities = await prisma.activity.findMany({
    orderBy: [{ order: "asc" }, { startDate: "desc" }],
  });

  return (
    <ActivitiesClient
      initialActivities={activities.map((a) => ({
        ...a,
        startDate: a.startDate,
        endDate: a.endDate,
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
      }))}
    />
  );
}

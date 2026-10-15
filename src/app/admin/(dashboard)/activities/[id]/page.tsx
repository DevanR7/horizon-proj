import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ActivityDetailClient } from "./ActivityDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Detail Kegiatan | Horizon Admin" };

  const act = await prisma.activity.findUnique({
    where: { id: numId },
    select: { title: true, organization: true },
  });

  return {
    title: act
      ? `${act.title} | Horizon Admin`
      : "Detail Kegiatan | Horizon Admin",
    description: "Detail riwayat kepengurusan kegiatan organisasi dan berkas bukti.",
  };
}

export default async function ActivityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = parseInt(id, 10);

  if (isNaN(numId)) {
    notFound();
  }

  const act = await prisma.activity.findUnique({
    where: { id: numId },
  });

  if (!act) {
    notFound();
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <ActivityDetailClient activity={act} />
    </div>
  );
}

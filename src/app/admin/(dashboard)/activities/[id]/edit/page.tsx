import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ActivityForm } from "../../components/ActivityForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Edit Kegiatan | Horizon Admin" };

  const act = await prisma.activity.findUnique({
    where: { id: numId },
    select: { title: true, organization: true },
  });

  return {
    title: act
      ? `Edit: ${act.title} | Horizon Admin`
      : "Edit Kegiatan | Horizon Admin",
    description: "Perbarui informasi rekam jejak kegiatan dan dokumen bukti.",
  };
}

export default async function EditActivityPage({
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
      <ActivityForm initialActivity={act} mode="edit" />
    </div>
  );
}

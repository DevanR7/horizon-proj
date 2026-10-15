import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ExperienceDetailClient } from "./ExperienceDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Detail Pengalaman | Horizon Admin" };

  const experience = await prisma.experience.findUnique({
    where: { id: numId },
    select: { position: true, institution: true },
  });

  return {
    title: experience
      ? `${experience.position} di ${experience.institution} | Horizon Admin`
      : "Detail Pengalaman | Horizon Admin",
    description: "Detail riwayat karir profesional, riwayat pendidikan, atau organisasi.",
  };
}

export default async function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = parseInt(id, 10);

  if (isNaN(numId)) {
    notFound();
  }

  const experience = await prisma.experience.findUnique({
    where: { id: numId },
  });

  if (!experience) {
    notFound();
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <ExperienceDetailClient experience={experience} />
    </div>
  );
}

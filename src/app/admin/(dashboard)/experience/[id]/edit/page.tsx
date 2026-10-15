import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ExperienceForm } from "../../components/ExperienceForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Edit Pengalaman | Horizon Admin" };

  const experience = await prisma.experience.findUnique({
    where: { id: numId },
    select: { position: true, institution: true },
  });

  return {
    title: experience
      ? `Edit: ${experience.position} | Horizon Admin`
      : "Edit Pengalaman | Horizon Admin",
    description: "Perbarui informasi riwayat pengalaman profesional dan akademik.",
  };
}

export default async function EditExperiencePage({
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
      <ExperienceForm mode="edit" initialExperience={experience} />
    </div>
  );
}

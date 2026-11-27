import { cache } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { SkillForm, SkillFormData } from "../../components/SkillForm";

const getSkillById = cache(async (id: number) => {
  return prisma.skill.findUnique({
    where: { id },
  });
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Edit Keahlian | Horizon Admin" };

  const skill = await getSkillById(numId).catch(() => null);
  return {
    title: skill
      ? `Edit: ${skill.name} | Horizon Admin`
      : "Edit Keahlian | Horizon Admin",
    description: "Perbarui informasi dan aset logo teknologi.",
  };
}

export default async function EditSkillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = parseInt(id, 10);

  if (isNaN(numId)) {
    notFound();
  }

  const r = await getSkillById(numId);
  if (!r) {
    notFound();
  }

  const skill: SkillFormData = {
    id: r.id,
    name: r.name,
    category: r.category,
    iconName: r.iconName,
    imageUrl: r.imageUrl,
    order: r.order ?? 0,
    description: r.description ?? "",
    isFeatured: Boolean(r.isFeatured),
    proficiency: r.proficiency ?? 85,
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <SkillForm initialSkill={skill} mode="edit" />
    </div>
  );
}

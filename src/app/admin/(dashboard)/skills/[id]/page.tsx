import { cache } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { SkillDetailClient, SkillDetailData } from "./SkillDetailClient";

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
  if (isNaN(numId)) return { title: "Detail Keahlian | Horizon Admin" };

  const skill = await getSkillById(numId).catch(() => null);
  return {
    title: skill
      ? `${skill.name} | Horizon Admin`
      : "Detail Keahlian | Horizon Admin",
    description: "Detail konfigurasi aset ikon dan rotasi running ribbon teknologi.",
  };
}

export default async function SkillDetailPage({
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

  const skill: SkillDetailData = {
    id: r.id,
    name: r.name,
    category: r.category,
    iconName: r.iconName,
    imageUrl: r.imageUrl,
    order: r.order ?? 0,
    description: r.description ?? null,
    isFeatured: Boolean(r.isFeatured),
    proficiency: r.proficiency ?? 85,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <SkillDetailClient skill={skill} />
    </div>
  );
}

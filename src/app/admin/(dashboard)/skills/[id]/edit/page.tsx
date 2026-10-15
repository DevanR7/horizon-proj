import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { SkillForm, SkillFormData } from "../../components/SkillForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return { title: "Edit Keahlian | Horizon Admin" };

  try {
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT "name", "category" FROM "Skill" WHERE id = $1`,
      numId
    );
    const skill = rows[0];
    return {
      title: skill
        ? `Edit: ${skill.name} | Horizon Admin`
        : "Edit Keahlian | Horizon Admin",
      description: "Perbarui informasi dan aset logo teknologi.",
    };
  } catch {
    return { title: "Edit Keahlian | Horizon Admin" };
  }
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

  let skill: SkillFormData | null = null;
  try {
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT * FROM "Skill" WHERE id = $1`,
      numId
    );
    if (rows && rows[0]) {
      const r = rows[0];
      skill = {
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
    }
  } catch (err) {
    console.error("Error fetching skill for edit:", err);
  }

  if (!skill) {
    notFound();
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <SkillForm initialSkill={skill} mode="edit" />
    </div>
  );
}

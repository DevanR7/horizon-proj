import prisma from "@/lib/prisma";
import { SkillsClient, SkillItem } from "./SkillsClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Skills & Tech Stack | Horizon Admin",
  description: "Kelola keahlian dan teknologi pada running ribbon halaman utama.",
};

export default async function SkillsPage() {
  let skills: SkillItem[] = [];
  try {
    const rows = await prisma.$queryRawUnsafe<any[]>(
      `SELECT * FROM "Skill" ORDER BY "order" ASC`
    );
    skills = (rows || []).map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      iconName: r.iconName,
      imageUrl: r.imageUrl,
      order: r.order ?? 0,
      description: r.description ?? null,
      isFeatured: Boolean(r.isFeatured),
      proficiency: r.proficiency ?? 85,
    }));
  } catch (err) {
    console.error("Error fetching skills:", err);
  }

  return <SkillsClient initialSkills={skills} />;
}

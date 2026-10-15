import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { PillarForm } from "../../../components/PillarForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pillarId = parseInt(id, 10);
  if (isNaN(pillarId)) return { title: "Edit Pillar | Horizon Admin" };

  const pillar = await prisma.capabilityPillar.findUnique({
    where: { id: pillarId },
  });

  if (!pillar) return { title: "Pillar Not Found | Horizon Admin" };

  return {
    title: `Edit ${pillar.title} | Horizon Admin`,
    description: `Edit data pilar kapabilitas ${pillar.title}`,
  };
}

export default async function EditPillarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pillarId = parseInt(id, 10);
  if (isNaN(pillarId)) notFound();

  const pillar = await prisma.capabilityPillar.findUnique({
    where: { id: pillarId },
  });

  if (!pillar) notFound();

  return <PillarForm initialData={pillar} isEdit={true} />;
}

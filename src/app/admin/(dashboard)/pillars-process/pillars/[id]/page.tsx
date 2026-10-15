import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { PillarDetailClient } from "../../components/PillarDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pillarId = parseInt(id, 10);
  if (isNaN(pillarId)) return { title: "Pillar Not Found | Horizon Admin" };

  const pillar = await prisma.capabilityPillar.findUnique({
    where: { id: pillarId },
  });

  if (!pillar) return { title: "Pillar Not Found | Horizon Admin" };

  return {
    title: `${pillar.title} | Horizon Admin`,
    description: `Detail pilar kapabilitas ${pillar.title}`,
  };
}

export default async function PillarDetailPage({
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

  return <PillarDetailClient pillar={pillar} />;
}

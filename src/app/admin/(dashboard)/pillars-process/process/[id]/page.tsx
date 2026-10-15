import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProcessStepDetailClient } from "../../components/ProcessStepDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stepId = parseInt(id, 10);
  if (isNaN(stepId)) return { title: "Step Not Found | Horizon Admin" };

  const step = await prisma.processStep.findUnique({
    where: { id: stepId },
  });

  if (!step) return { title: "Step Not Found | Horizon Admin" };

  return {
    title: `Step ${step.stepNumber}: ${step.title} | Horizon Admin`,
    description: `Detail tahapan metodologi ${step.stepNumber} - ${step.title}`,
  };
}

export default async function ProcessStepDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stepId = parseInt(id, 10);
  if (isNaN(stepId)) notFound();

  const step = await prisma.processStep.findUnique({
    where: { id: stepId },
  });

  if (!step) notFound();

  return <ProcessStepDetailClient step={step} />;
}

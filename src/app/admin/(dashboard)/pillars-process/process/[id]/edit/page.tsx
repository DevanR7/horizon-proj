import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProcessStepForm } from "../../../components/ProcessStepForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stepId = parseInt(id, 10);
  if (isNaN(stepId)) return { title: "Edit Step" };

  const step = await prisma.processStep.findUnique({
    where: { id: stepId },
  });

  if (!step) return { title: "Step Not Found" };

  return {
    title: `Edit Step ${step.stepNumber}: ${step.title}`,
    description: `Edit data tahapan metodologi ${step.stepNumber} - ${step.title}`,
  };
}

export default async function EditProcessStepPage({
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

  return <ProcessStepForm initialData={step} isEdit={true} />;
}

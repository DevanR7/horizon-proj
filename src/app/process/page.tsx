import prisma from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ProcessFlowClient, ProcessFlowStep } from "./components";
import { DEFAULT_STEPS } from "./constants";
import { getPageHeader } from "@/lib/page-headers";

export const revalidate = 60;

export const metadata = {
  title: "Process & Methodology | Project Horizon",
  description: "A disciplined 4-stage execution lifecycle bridging systems analysis, creative production, and data-driven growth.",
};

export default async function ProcessPage() {
  const [dbSteps, pageHeader] = await Promise.all([
    prisma.processStep
      ? prisma.processStep.findMany({ orderBy: { order: "asc" } }).catch(() => [])
      : [],
    getPageHeader("process"),
  ]);

  const steps: ProcessFlowStep[] =
    dbSteps.length > 0
      ? dbSteps.map((s, idx) => ({
          id: s.id,
          stepNumber: s.stepNumber || `0${idx + 1}`,
          title: s.title,
          titleId: s.titleId,
          phase: s.phase,
          phaseId: s.phaseId,
          desc: s.description,
          descId: s.descriptionId,
          deliverable: s.deliverable,
          deliverableId: s.deliverableId,
          tags: s.tags,
          tagsId: s.tagsId,
          iconName: s.iconName || (idx === 0 ? "Search" : idx === 1 ? "Code" : idx === 2 ? "Zap" : "Rocket"),
          previewType: s.previewType,
          previewData: s.previewData,
        }))
      : DEFAULT_STEPS;

  return (
    <PortfolioShell showGradientWaves={true}>
      <ProcessFlowClient steps={steps} header={pageHeader} />
    </PortfolioShell>
  );
}

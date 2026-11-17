import prisma from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ProcessFlowClient } from "./components";
import { getPageHeader } from "@/lib/page-headers";
import { DEFAULT_STEPS } from "./constants";
import type { ProcessFlowStep } from "./types";

export const revalidate = 60;

export async function generateMetadata() {
  try {
    const pageHeader = await getPageHeader("process");
    const heading = pageHeader?.heading || "Engineering Process & Architecture Methodology";
    const description =
      pageHeader?.subheading ||
      "Disciplined 4-stage technical execution lifecycle: from scoping and domain modeling to scalable production deployment.";

    return {
      title: `${heading} | Horizon`,
      description,
      openGraph: {
        title: `${heading} | Horizon`,
        description,
      },
    };
  } catch {
    return {
      title: "Engineering Process & Architecture Methodology | Horizon",
      description:
        "Disciplined 4-stage technical execution lifecycle: from scoping and domain modeling to scalable production deployment.",
    };
  }
}

export default async function ProcessPage() {
  const [dbSteps, pageHeader] = await Promise.all([
    (prisma.processStep
      ? prisma.processStep.findMany({ orderBy: { order: "asc" } })
      : Promise.resolve([])
    ).catch(() => []),
    getPageHeader("process"),
  ]);

  const rawSteps = dbSteps.length > 0 ? dbSteps : DEFAULT_STEPS;
  const steps: ProcessFlowStep[] = rawSteps.map((s: any) => ({
    id: s.id,
    stepNumber: s.stepNumber,
    title: s.title,
    titleId: s.titleId,
    phase: s.phase,
    phaseId: s.phaseId,
    desc: s.description || s.desc || "",
    descId: s.descriptionId || s.descId || s.description || s.desc || "",
    deliverable: s.deliverable,
    deliverableId: s.deliverableId,
    tags: s.tags,
    tagsId: s.tagsId,
    iconName: s.iconName,
    previewType: s.previewType,
    previewData: s.previewData,
  }));

  return (
    <PortfolioShell showGradientWaves={true}>
      <ProcessFlowClient steps={steps} header={pageHeader} />
    </PortfolioShell>
  );
}

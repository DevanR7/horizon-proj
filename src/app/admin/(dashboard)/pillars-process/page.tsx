import prisma from "@/lib/prisma";
import { getPageHeader } from "@/lib/page-headers";
import { PillarsProcessClient } from "./PillarsProcessClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pillars & Process | Admin Dashboard",
  description: "Kelola 4 pilar kapabilitas dan 4 tahapan metodologi rekayasa.",
};

export default async function PillarsProcessPage() {
  const [pillars, steps, aboutHeader, processHeader] = await Promise.all([
    (prisma.capabilityPillar
      ? prisma.capabilityPillar.findMany({ orderBy: { order: "asc" } })
      : Promise.resolve([])
    ).catch(() => []),
    (prisma.processStep
      ? prisma.processStep.findMany({ orderBy: { order: "asc" } })
      : Promise.resolve([])
    ).catch(() => []),
    getPageHeader("about"),
    getPageHeader("process"),
  ]);

  return (
    <PillarsProcessClient
      initialPillars={pillars}
      initialSteps={steps}
      initialAboutHeader={aboutHeader}
      initialProcessHeader={processHeader}
    />
  );
}

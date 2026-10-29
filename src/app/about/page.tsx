import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { getPageHeader } from "@/lib/page-headers";
import {
  AboutProfileHero,
  AboutMetricsStrip,
  AboutPillarsGrid,
  AboutTechStackSection,
  AboutProcessSection,
  AboutClientsSection,
} from "@/components/portfolio/about";
import { DEFAULT_STEPS } from "@/app/process/constants";

export const revalidate = 60;

export async function generateMetadata() {
  const [profile, pageHeader] = await Promise.all([
    getProfile(),
    getPageHeader("about"),
  ]);

  const name = profile?.name || "Devan Ramiro Putra, Tjen";
  const title = pageHeader?.heading || `About & Engineering Ethos | ${name}`;
  const description =
    pageHeader?.subheading ||
    profile?.bio ||
    "Professional background, systems analysis, production tech stack, engineering methodology, and architectural ethos.";

  return {
    title: `${title} — Project Horizon`,
    description,
    openGraph: {
      title: `${title} — Project Horizon`,
      description,
      images: profile?.avatarUrl ? [{ url: profile.avatarUrl }] : undefined,
    },
  };
}

export default async function AboutPage() {
  const [profile, dbPillars, dbMetrics, dbSkills, dbProcess, dbPartners, pageHeader] = await Promise.all([
    getProfile(),
    (prisma.capabilityPillar
      ? prisma.capabilityPillar.findMany({ orderBy: { order: "asc" } })
      : Promise.resolve([])
    ).catch(() => []),
    (prisma.metric
      ? prisma.metric.findMany({ orderBy: { order: "asc" } })
      : Promise.resolve([])
    ).catch(() => []),
    (prisma.skill
      ? prisma.skill.findMany({ orderBy: [{ order: "asc" }, { proficiency: "desc" }] })
      : Promise.resolve([])
    ).catch(() => []),
    (prisma.processStep
      ? prisma.processStep.findMany({ orderBy: { order: "asc" } })
      : Promise.resolve([])
    ).catch(() => []),
    (prisma.partner
      ? prisma.partner.findMany({ where: { isFeatured: true }, orderBy: { order: "asc" } })
      : Promise.resolve([])
    ).catch(() => []),
    getPageHeader("about"),
  ]);

  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12">
        {/* 1. Signature Profile Hero with Portrait, Dynamic Multi-roles, Narrative Bio & Actions */}
        <AboutProfileHero profile={profile} header={pageHeader} />

        {/* 2. Key Production Impact Metrics Strip (Floating, Centered, Non-Boxy) */}
        <AboutMetricsStrip metrics={dbMetrics} />

        {/* 3. 4 Multidisciplinary Engineering Pillars */}
        <AboutPillarsGrid dbPillars={dbPillars} />

        {/* 4. Production-Tested Tech Stack & Architecture Fluency */}
        <AboutTechStackSection skills={dbSkills} />

        {/* 5. 4-Stage Execution Methodology & Process */}
        <AboutProcessSection steps={dbProcess.length > 0 ? dbProcess : (DEFAULT_STEPS as any)} />

        {/* 6. Real Client & Industry Collaborations Showcase */}
        <AboutClientsSection partners={dbPartners} />
      </div>
    </PortfolioShell>
  );
}

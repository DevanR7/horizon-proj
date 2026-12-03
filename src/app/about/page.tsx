import type { Metadata } from "next";
import prisma, { isBuildPhase } from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { getPageHeader } from "@/lib/page-headers";
import { stripHtml } from "@/lib/utils";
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

export async function generateMetadata(): Promise<Metadata> {
  const [profile, pageHeader] = await Promise.all([
    getProfile().catch(() => null),
    getPageHeader("about"),
  ]);

  const description =
    stripHtml(pageHeader?.subheading) ||
    stripHtml(profile?.bio) ||
    "Information Systems graduate (Cum Laude, GPA 3.93) and BNSP-certified 3D visual practitioner building structured ERP platforms, full-stack web applications, and clear user interfaces.";

  return {
    title: "About",
    description,
    alternates: {
      canonical: "/about",
    },
    openGraph: {
      title: "About | Horizon",
      description,
      url: "/about",
      images: profile?.avatarUrl ? [{ url: profile.avatarUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: "About | Horizon",
      description,
    },
  };
}

async function queryOrBuildFallback<T>(fn: () => Promise<T[]>): Promise<T[]> {
  try {
    return await fn();
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[AboutPage] Database unavailable during build:", error);
      return [];
    }
    throw error;
  }
}

export default async function AboutPage() {
  const [profile, dbPillars, dbMetrics, dbSkills, dbProcess, dbPartners, pageHeader] = await Promise.all([
    getProfile(),
    queryOrBuildFallback(() => prisma.capabilityPillar.findMany({ orderBy: { order: "asc" } })),
    queryOrBuildFallback(() => prisma.metric.findMany({ orderBy: { order: "asc" } })),
    queryOrBuildFallback(() =>
      prisma.skill.findMany({ orderBy: [{ order: "asc" }, { proficiency: "desc" }] })
    ),
    queryOrBuildFallback(() => prisma.processStep.findMany({ orderBy: { order: "asc" } })),
    queryOrBuildFallback(() =>
      prisma.partner.findMany({ where: { isFeatured: true }, orderBy: { order: "asc" } })
    ),
    getPageHeader("about"),
  ]);

  return (
    <PortfolioShell themeScheme="monochrome">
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
        <AboutProcessSection steps={dbProcess.length > 0 ? dbProcess : DEFAULT_STEPS} />

        {/* 6. Real Client & Industry Collaborations Showcase */}
        {pageHeader?.badge !== "hidden" && <AboutClientsSection partners={dbPartners} />}
      </div>
    </PortfolioShell>
  );
}

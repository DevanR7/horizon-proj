import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { getPageHeader } from "@/lib/page-headers";
import { AboutHeaderClient } from "@/components/portfolio/AboutHeaderClient";
import { AboutPillarsGrid, AboutMetricsStrip } from "@/components/portfolio/about";

export const revalidate = 60;

export const metadata = {
  title: "About | Systems, Creative & Growth — Project Horizon",
  description: "Professional background, core capability pillars, and multidisciplinary execution philosophy.",
};

export default async function AboutPage() {
  const [profile, dbPillars, dbMetrics, pageHeader] = await Promise.all([
    getProfile(),
    (prisma.capabilityPillar ? prisma.capabilityPillar.findMany({ orderBy: { order: "asc" } }) : Promise.resolve([])).catch(() => []),
    (prisma.metric ? prisma.metric.findMany({ orderBy: { order: "asc" } }) : Promise.resolve([])).catch(() => []),
    getPageHeader("about"),
  ]);

  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16">
        {/* Dynamic Header */}
        <AboutHeaderClient
          header={pageHeader}
          cvUrl={profile?.cvUrl}
          email={profile?.email}
          profileBio={profile?.bio}
        />

        {/* 4 Capability Pillars Grid */}
        <AboutPillarsGrid dbPillars={dbPillars} />

        {/* Production Metrics Strip */}
        <AboutMetricsStrip metrics={dbMetrics} />
      </div>
    </PortfolioShell>
  );
}

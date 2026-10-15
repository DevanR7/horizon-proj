import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import {
  HeroSection,
  TechTickerRibbon,
  EthosSection,
  TelemetrySection,
  ModularExploreGrid,
} from "@/components/portfolio/home";

export const revalidate = 60;

const DEFAULT_TECH_STACK_ITEMS = [
  { label: "NEXT.JS & REACT", iconName: "Nextjs", imageUrl: null },
  { label: "TYPESCRIPT & NODE", iconName: "TypeScript", imageUrl: null },
  { label: "LARAVEL & PHP", iconName: "Laravel", imageUrl: null },
  { label: "TAILWIND CSS", iconName: "TailwindCSS", imageUrl: null },
  { label: "DOCKER & K8S", iconName: "Docker", imageUrl: null },
  { label: "POSTGRESQL & PRISMA", iconName: "PostgreSQL", imageUrl: null },
  { label: "REDIS CACHE", iconName: "Redis", imageUrl: null },
  { label: "PYTHON & AI", iconName: "Python", imageUrl: null },
  { label: "GOLANG CORE", iconName: "Golang", imageUrl: null },
  { label: "AWS CLOUD", iconName: "AWS", imageUrl: null },
];

export default async function Home() {
  const [profile, dbSkills, dbMetrics] = await Promise.all([
    getProfile(),
    (prisma.skill ? prisma.skill.findMany({ orderBy: { order: "asc" } }) : Promise.resolve([])).catch(() => []),
    (prisma.metric ? prisma.metric.findMany({ orderBy: { order: "asc" } }) : Promise.resolve([])).catch(() => []),
  ]);

  const techStackItems =
    dbSkills.length > 0
      ? dbSkills.map((s) => ({
          label: s.name,
          iconName: s.iconName,
          imageUrl: s.imageUrl,
        }))
      : DEFAULT_TECH_STACK_ITEMS;

  return (
    <PortfolioShell showColorBends={true}>
      <HeroSection profile={profile} />
      <TechTickerRibbon items={techStackItems} />
      <EthosSection
        ethosQuote={(profile as any)?.ethosQuote}
        ethosQuoteId={(profile as any)?.ethosQuoteId}
        metrics={dbMetrics}
      />
      <TelemetrySection
        githubUsername={(profile as any)?.githubUsername}
        discordUserId={(profile as any)?.discordUserId}
      />
      <ModularExploreGrid />
    </PortfolioShell>
  );
}

import type { Metadata } from "next";
import prisma, { withPrismaRetry } from "@/lib/prisma";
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

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const name = profile?.name || "Devan Ramiro Putra, Tjen";
  const title = profile?.title || "Full-Stack Engineer & Systems Architect";
  const bio =
    profile?.bio ||
    profile?.heroDesc ||
    "Personal portfolio and engineering exhibition crafted with modern web systems.";

  return {
    title: `${name} | ${title}`,
    description: bio,
    openGraph: {
      title: `${name} | ${title}`,
      description: bio,
      type: "website",
      images: profile?.avatarUrl ? [{ url: profile.avatarUrl }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | ${title}`,
      description: bio,
      images: profile?.avatarUrl ? [profile.avatarUrl] : [],
    },
  };
}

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
  const [profile, dbSkills, dbMetrics, dbExploreCards] = await Promise.all([
    getProfile(),
    (prisma.skill
      ? withPrismaRetry(() => prisma.skill.findMany({ orderBy: { order: "asc" } }))
      : Promise.resolve([])
    ).catch(() => []),
    (prisma.metric
      ? withPrismaRetry(() => prisma.metric.findMany({ orderBy: { order: "asc" } }))
      : Promise.resolve([])
    ).catch(() => []),
    (prisma.exploreCard
      ? withPrismaRetry(() =>
          prisma.exploreCard.findMany({
            where: { isActive: true },
            orderBy: { order: "asc" },
          })
        )
      : Promise.resolve([])
    ).catch(() => []),
  ]);

  const featuredSkills = dbSkills.filter((s) => s.isFeatured);
  const displaySkills = featuredSkills.length > 0 ? featuredSkills : dbSkills;

  const techStackItems =
    displaySkills.length > 0
      ? displaySkills.map((s) => ({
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
        wakatimeUser={(profile as any)?.wakatimeUser}
      />
      <ModularExploreGrid cards={dbExploreCards} />
    </PortfolioShell>
  );
}

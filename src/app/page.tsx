import type { Metadata } from "next";
import prisma, { isBuildPhase } from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { getPrimaryTitle } from "@/lib/profile-titles";
import { getSiteUrl, stripHtml } from "@/lib/utils";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import {
  HeroSection,
  TechTickerRibbon,
  EthosSection,
  FeaturedProjectsSection,
  TelemetrySection,
  ModularExploreGrid,
} from "@/components/portfolio/home";
import { GsapLuminousDivider } from "@/components/ui/GsapLuminousDivider";
import { JsonLd } from "@/components/seo/JsonLd";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile().catch(() => null);
  const personName = profile?.name?.split(",")[0]?.trim() || "Devan Ramiro Putra";
  const primaryRole = getPrimaryTitle(profile?.title) || "Full-Stack Web Developer & Systems Analyst";
  const fullTitle = `${personName} | ${primaryRole}`;
  const bio =
    stripHtml(profile?.heroDesc) ||
    stripHtml(profile?.bio) ||
    "Information Systems graduate (Cum Laude, GPA 3.93) building end-to-end ERP platforms and full-stack web applications.";

  return {
    title: {
      absolute: personName,
    },
    description: bio,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: fullTitle,
      description: bio,
      url: "/",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: bio,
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

async function queryOrBuildFallback<T>(fn: () => Promise<T[]>): Promise<T[]> {
  try {
    return await fn();
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[Home] Database unavailable during build:", error);
      return [];
    }
    throw error;
  }
}

export default async function Home() {
  const [profile, dbSkills, dbMetrics, dbExploreCards, dbFeaturedProjects] = await Promise.all([
    getProfile(),
    queryOrBuildFallback(() => prisma.skill.findMany({ orderBy: { order: "asc" } })),
    queryOrBuildFallback(() => prisma.metric.findMany({ orderBy: { order: "asc" } })),
    queryOrBuildFallback(() =>
      prisma.exploreCard.findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
      })
    ),
    queryOrBuildFallback(() =>
      prisma.project.findMany({
        include: {
          images: {
            orderBy: [{ isPrimary: "desc" }, { id: "asc" }],
            take: 1,
          },
        },
        orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
        take: 3,
      })
    ),
  ]);

  const featuredHomeProjects = dbFeaturedProjects.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    metricHighlight: p.metricHighlight,
    shortDesc: p.shortDesc,
    demoUrl: p.demoUrl,
    techStack: p.techStack,
    imageUrl: p.images?.[0]?.imageUrl || null,
  }));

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
    <PortfolioShell showColorBends={true} themeScheme="monochrome">
      <JsonLd
        name={profile?.name || "Devan Ramiro Putra, Tjen"}
        jobTitle={getPrimaryTitle(profile?.title)}
        description={stripHtml(profile?.bio) || stripHtml(profile?.heroDesc)}
        avatarUrl={profile?.avatarUrl}
        githubUrl={profile?.githubUrl}
        linkedinUrl={profile?.linkedinUrl}
        email={profile?.email}
        location={profile?.location}
        siteUrl={getSiteUrl()}
      />
      <HeroSection profile={profile} />
      <TechTickerRibbon items={techStackItems} />
      <EthosSection
        ethosQuote={profile?.ethosQuote}
        ethosQuoteId={profile?.ethosQuoteId}
        metrics={dbMetrics}
      />
      {featuredHomeProjects.length > 0 && (
        <>
          <GsapLuminousDivider />
          <FeaturedProjectsSection projects={featuredHomeProjects} />
        </>
      )}
      <GsapLuminousDivider />
      <TelemetrySection
        githubUsername={profile?.githubUsername}
        discordUserId={profile?.discordUserId}
        wakatimeUser={profile?.wakatimeUser}
      />
      <GsapLuminousDivider />
      <ModularExploreGrid cards={dbExploreCards} />
    </PortfolioShell>
  );
}

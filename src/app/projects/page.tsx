import type { Metadata } from "next";
import prisma, { isBuildPhase } from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ProjectsGrid, ProjectCardData } from "@/components/portfolio/ProjectsGrid";
import { getPageHeader } from "@/lib/page-headers";
import { CaseStudiesHeaderClient } from "@/components/portfolio/CaseStudiesHeaderClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Production web platforms and B2B operational systems built end to end, including a 40-module enterprise ERP and automated booking systems.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    title: "Projects | Devan Ramiro Putra",
    description:
      "Production web platforms and B2B operational systems built end to end, including a 40-module enterprise ERP and automated booking systems.",
    url: "/projects",
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects | Devan Ramiro Putra",
    description:
      "Production web platforms and B2B operational systems built end to end, including a 40-module enterprise ERP and automated booking systems.",
  },
};

export default async function ProjectsPage() {
  let dbProjects: any[] = [];
  let pageHeader = null;

  try {
    const results = await Promise.all([
      prisma.project.findMany({
        include: { images: true },
        orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
      }),
      getPageHeader("projects").catch(() => null),
    ]);
    dbProjects = results[0] || [];
    pageHeader = results[1] || null;
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[ProjectsPage] Fallback due to database unavailable at build:", error);
    } else {
      throw error;
    }
  }

  const allProjects: ProjectCardData[] = dbProjects.map((p) => ({
    id: `db-${p.id}`,
    slug: p.slug,
    title: p.title,
    category:
      p.category ||
      (p.title.toLowerCase().includes("erp") ? "ENTERPRISE ERP" : "WEB PLATFORM"),
    type: "web",
    metric: p.metricHighlight || (p.isFeatured ? "Featured Core" : "Live Production"),
    description: p.shortDesc,
    fullDesc: p.fullDesc,
    techStack: p.techStack
      .split(",")
      .map((t: string) => t.trim().replace(/^(?:dan|and)\s+/i, ""))
      .filter(Boolean),
    image: p.images?.[0]?.imageUrl || "",
    images:
      p.images && p.images.length > 0
        ? p.images.map((img: { imageUrl: string }) => img.imageUrl)
        : [],
    demoUrl: p.demoUrl,
    repoUrl: p.repoUrl,
    videoUrl: p.videoUrl,
    isFeatured: p.isFeatured,
  }));

  const categoryCount = new Set(
    allProjects.map((p) => p.category.trim().toLowerCase()).filter(Boolean)
  ).size;
  const techCount = new Set(
    allProjects.flatMap((p) => p.techStack.map((t) => t.trim().toLowerCase())).filter(Boolean)
  ).size;
  const coreCount = allProjects.filter((p) => p.isFeatured).length;

  return (
    <PortfolioShell showDotGrid={true} themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 font-sans">
        {/* Header Showcase Section */}
        <CaseStudiesHeaderClient
          header={pageHeader || undefined}
          totalCount={allProjects.length}
          coreCount={coreCount}
          categoryCount={categoryCount}
          techCount={techCount}
        />

        {/* Dynamic Project Showcase Grid with Filter Toolbar */}
        <ProjectsGrid projects={allProjects} />
      </div>
    </PortfolioShell>
  );
}

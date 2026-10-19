import prisma from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ProjectsGrid, ProjectCardData } from "@/components/portfolio/ProjectsGrid";
import { getPageHeader } from "@/lib/page-headers";
import { CaseStudiesHeaderClient } from "@/components/portfolio/CaseStudiesHeaderClient";

export const revalidate = 60;

export const metadata = {
  title: "Selected Works & Project Showcase | Horizon",
  description: "Curated portfolio of web systems, digital marketing campaigns, and creative interface prototypes.",
};

export default async function ProjectsPage() {
  const [dbProjects, pageHeader] = await Promise.all([
    prisma.project.findMany({
      include: { images: true },
      orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    }),
    getPageHeader("projects"),
  ]);

  const dbProjectsList: ProjectCardData[] = dbProjects.map((p) => ({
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
      .map((t) => t.trim().replace(/^(?:dan|and)\s+/i, ""))
      .filter(Boolean),
    image: p.images?.[0]?.imageUrl || "",
    images:
      p.images && p.images.length > 0
        ? p.images.map((img) => img.imageUrl)
        : [],
    demoUrl: p.demoUrl,
    repoUrl: p.repoUrl,
    videoUrl: p.videoUrl,
    isFeatured: p.isFeatured,
  }));

  const allProjects = dbProjectsList;

  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 font-sans">
        {/* Header Showcase Section */}
        <CaseStudiesHeaderClient header={pageHeader} totalCount={allProjects.length} />

        {/* Dynamic Project Showcase Grid with Filter Toolbar */}
        <ProjectsGrid projects={allProjects} />
      </div>
    </PortfolioShell>
  );
}

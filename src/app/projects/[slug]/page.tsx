import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import {
  ProjectCaseStudyClient,
  ProjectDetailDTO,
} from "./components/ProjectCaseStudyClient";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getProject(slug: string) {
  const numericId = parseInt(slug, 10);
  const isNumeric = !isNaN(numericId) && String(numericId) === slug;

  return prisma.project.findFirst({
    where: {
      OR: [
        { slug },
        ...(isNumeric ? [{ id: numericId }] : []),
      ],
    },
    include: {
      images: {
        orderBy: [{ isPrimary: "desc" }, { id: "asc" }],
      },
    },
  });
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {
      title: "Project Not Found | Horizon",
      description: "The requested project case study could not be located.",
    };
  }

  const title = `${project.title} - Case Study | Horizon`;
  const description =
    project.shortDesc ||
    "In-depth systems architecture and engineering case study curated on Horizon.";
  const primaryImage = project.images?.[0]?.imageUrl || "";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: primaryImage ? [{ url: primaryImage }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: primaryImage ? [primaryImage] : [],
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const p = await getProject(slug);

  if (!p) {
    notFound();
  }

  const projectDTO: ProjectDetailDTO = {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category:
      p.category ||
      (p.title.toLowerCase().includes("erp") ? "ENTERPRISE ERP" : "WEB PLATFORM"),
    metric: p.metricHighlight || (p.isFeatured ? "Featured Core" : "Live Production"),
    shortDesc: p.shortDesc,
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
  };

  return (
    <PortfolioShell showGradientWaves={true}>
      <ProjectCaseStudyClient project={projectDTO} />
    </PortfolioShell>
  );
}

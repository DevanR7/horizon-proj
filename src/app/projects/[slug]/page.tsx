import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma, { isBuildPhase } from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { stripHtml } from "@/lib/utils";
import {
  ProjectCaseStudyClient,
  ProjectDetailDTO,
  AdjacentProjectDTO,
} from "./components/ProjectCaseStudyClient";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const projects = await prisma.project.findMany({
      select: { slug: true },
      take: 50,
    });

    return projects
      .filter((p) => Boolean(p.slug))
      .map((p) => ({
        slug: p.slug,
      }));
  } catch (error) {
    console.warn("[generateStaticParams] Could not pre-fetch project slugs:", error);
    return [];
  }
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

const getProject = cache(async (slug: string) => {
  try {
    const numericId = parseInt(slug, 10);
    const isNumeric = !isNaN(numericId) && String(numericId) === slug;

    return await prisma.project.findFirst({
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
  } catch (error) {
    if (isBuildPhase()) {
      console.warn("[getProject] Database unavailable during build:", error);
      return null;
    }
    throw error;
  }
});

async function getAdjacentProjects(currentId: number): Promise<{
  prev: AdjacentProjectDTO | null;
  next: AdjacentProjectDTO | null;
}> {
  try {
    const all = await prisma.project.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        images: {
          select: { imageUrl: true },
          orderBy: [{ isPrimary: "desc" }, { id: "asc" }],
          take: 1,
        },
      },
      orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    });

    if (all.length <= 1) {
      return { prev: null, next: null };
    }

    const currentIndex = all.findIndex((p) => p.id === currentId);
    if (currentIndex === -1) {
      return { prev: null, next: null };
    }

    const prevItem = currentIndex > 0 ? all[currentIndex - 1] : all[all.length - 1];
    const nextItem = currentIndex < all.length - 1 ? all[currentIndex + 1] : all[0];

    return {
      prev: {
        slug: prevItem.slug,
        title: prevItem.title,
        category: prevItem.category || "PROJECT",
        image: prevItem.images?.[0]?.imageUrl || "",
      },
      next: {
        slug: nextItem.slug,
        title: nextItem.title,
        category: nextItem.category || "PROJECT",
        image: nextItem.images?.[0]?.imageUrl || "",
      },
    };
  } catch {
    return { prev: null, next: null };
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug).catch(() => null);

  if (!project) {
    return {
      title: "Project Not Found",
      description: "The requested project case study could not be located.",
    };
  }

  const title = project.title;
  const description =
    stripHtml(project.shortDesc) ||
    "In-depth systems architecture and engineering case study.";
  const primaryImage = project.images?.[0]?.imageUrl || "";

  return {
    title,
    description,
    openGraph: {
      title: `Horizon | ${title}`,
      description,
      type: "article",
      images: primaryImage ? [{ url: primaryImage }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `Horizon | ${title}`,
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

  const adjacent = await getAdjacentProjects(p.id);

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
    <PortfolioShell themeScheme="monochrome">
      <ProjectCaseStudyClient
        project={projectDTO}
        prevProject={adjacent.prev}
        nextProject={adjacent.next}
      />
    </PortfolioShell>
  );
}

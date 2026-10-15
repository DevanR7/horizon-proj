import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getPageHeader } from "@/lib/page-headers";
import { ProjectsClient } from "./ProjectsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
};

export default async function AdminProjectsPage() {
  const [projects, pageHeader] = await Promise.all([
    prisma.project.findMany({
      orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
      include: {
        images: true,
      },
    }),
    getPageHeader("projects"),
  ]);

  return (
    <ProjectsClient
      initialProjects={projects}
      initialPageHeader={pageHeader}
    />
  );
}

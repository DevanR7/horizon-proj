import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ProjectDetailClient } from "./ProjectDetailClient";

export const metadata: Metadata = {
  title: "Detail Proyek | Horizon Admin",
  description: "Lihat detail komprehensif dan metrik hasil proyek portofolio.",
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const projectId = parseInt(id, 10);

  if (isNaN(projectId)) {
    notFound();
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      images: true,
    },
  });

  if (!project) {
    notFound();
  }

  return <ProjectDetailClient project={project} />;
}

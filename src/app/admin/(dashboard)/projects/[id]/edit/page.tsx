import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ProjectForm } from "../../components/ProjectForm";

export const metadata: Metadata = {
  title: "Edit Proyek | Horizon Admin",
  description: "Sunting detail dan konfigurasi studi kasus proyek di Horizon CMS.",
};

export default async function EditProjectPage({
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

  return <ProjectForm mode="edit" initialProject={project} />;
}

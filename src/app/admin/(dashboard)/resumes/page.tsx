import prisma, { withPrismaRetry } from "@/lib/prisma";
import { ResumesClient } from "./ResumesClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Berkas CV & Resume | Horizon Admin",
  description: "Kelola multi-versi berkas Curriculum Vitae (PDF maksimal 5 MB) dengan proteksi validasi signature binary magic-byte.",
};

export default async function ResumesPage() {
  const resumes = await withPrismaRetry(() =>
    prisma.resume.findMany({
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    })
  );

  // Clean serialization for client component
  const serializedResumes = resumes.map((r) => ({
    id: r.id,
    title: r.title,
    fileUrl: r.fileUrl,
    fileName: r.fileName,
    fileSize: r.fileSize,
    versionTag: r.versionTag,
    isPrimary: r.isPrimary,
    downloadCount: r.downloadCount,
    description: r.description,
    createdAt: r.createdAt.toISOString(),
  }));

  return <ResumesClient initialResumes={serializedResumes} />;
}

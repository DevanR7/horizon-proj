import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { PartnerDetailClient } from "./PartnerDetailClient";
import { RelatedProject } from "../types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  try {
    const { id } = await params;
    const numId = parseInt(id, 10);
    if (isNaN(numId)) return { title: "Detail Klien | Horizon Admin" };

    const partner = await withPrismaRetry(() =>
      prisma.partner.findUnique({
        where: { id: numId },
        select: { name: true, industry: true },
      })
    );

    return {
      title: partner
        ? `${partner.name} | Horizon Admin`
        : "Detail Klien | Horizon Admin",
      description: "Inspeksi kredensial, lingkup proyek, dan status publikasi klien.",
    };
  } catch (error) {
    console.error("Failed to generate metadata for client detail:", error);
    return { title: "Detail Klien | Horizon Admin" };
  }
}

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = parseInt(id, 10);

  if (isNaN(numId)) {
    notFound();
  }

  const partner = await withPrismaRetry(() =>
    prisma.partner.findUnique({
      where: { id: numId },
    })
  );

  if (!partner) {
    notFound();
  }

  // Cari proyek portofolio yang memiliki kaitan dengan entitas klien ini
  let relatedProjects: RelatedProject[] = [];
  try {
    const allProjects = await withPrismaRetry(() =>
      prisma.project.findMany({
        select: {
          id: true,
          title: true,
          slug: true,
          category: true,
          metricHighlight: true,
          shortDesc: true,
        },
        orderBy: { order: "asc" },
      })
    );

    // Filter proyek yang relevan berdasarkan kemiripan nama klien
    const cleanKeywords = partner.name
      .toLowerCase()
      .replace(/^(pt|cv|ud|studio|inc|co|ltd)\.?\s+/gi, "")
      .trim()
      .split(/\s+/)
      .filter((k) => k.length >= 3);

    relatedProjects = allProjects.filter((p) => {
      const fullText = `${p.title} ${p.shortDesc || ""}`.toLowerCase();
      return cleanKeywords.some((kw) => fullText.includes(kw));
    });
  } catch (err) {
    console.error("Failed to query related projects for partner:", err);
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <PartnerDetailClient
        partner={partner as any}
        relatedProjects={relatedProjects}
      />
    </div>
  );
}

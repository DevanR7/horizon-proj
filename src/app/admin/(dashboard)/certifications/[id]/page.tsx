import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { CertificationDetailClient } from "./CertificationDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  try {
    const { id } = await params;
    const numId = parseInt(id, 10);
    if (isNaN(numId)) return { title: "Detail Sertifikasi" };

    const cert = await withPrismaRetry(() =>
      prisma.certification.findUnique({
        where: { id: numId },
        select: { name: true, issuer: true },
      })
    );

    return {
      title: cert
        ? `${cert.name}`
        : "Detail Sertifikasi",
      description: "Detail kredensial lisensi dan sertifikasi profesional.",
    };
  } catch (error) {
    console.error("Failed to generate metadata for cert detail:", error);
    return { title: "Detail Sertifikasi" };
  }
}

export default async function CertificationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = parseInt(id, 10);

  if (isNaN(numId)) {
    notFound();
  }

  const cert = await withPrismaRetry(() =>
    prisma.certification.findUnique({
      where: { id: numId },
    })
  );

  if (!cert) {
    notFound();
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <CertificationDetailClient certification={cert} />
    </div>
  );
}


import type { Metadata } from "next";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { CertificationsClient } from "./CertificationsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sertifikasi & Lisensi",
  description: "Kelola sertifikat kompetensi, nomor kredensial, dan berkas bukti di Horizon Admin.",
};

export default async function AdminCertificationsPage() {
  const certifications = await withPrismaRetry(() =>
    prisma.certification.findMany({
      orderBy: [{ order: "asc" }, { issueDate: "desc" }],
    })
  );

  return (
    <CertificationsClient
      initialCertifications={certifications.map((c) => ({
        ...c,
        issueDate: c.issueDate,
        expiryDate: c.expiryDate,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      }))}
    />
  );
}


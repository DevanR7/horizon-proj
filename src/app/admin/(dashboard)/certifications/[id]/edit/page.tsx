import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { CertificationForm } from "../../components/CertificationForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  try {
    const { id } = await params;
    const numId = parseInt(id, 10);
    if (isNaN(numId)) return { title: "Edit Sertifikasi | Horizon Admin" };

    const cert = await withPrismaRetry(() =>
      prisma.certification.findUnique({
        where: { id: numId },
        select: { name: true, issuer: true },
      })
    );

    return {
      title: cert
        ? `Edit: ${cert.name} | Horizon Admin`
        : "Edit Sertifikasi | Horizon Admin",
      description: "Perbarui informasi kredensial sertifikasi dan lisensi profesional.",
    };
  } catch (error) {
    console.error("Failed to generate metadata for cert edit:", error);
    return { title: "Edit Sertifikasi | Horizon Admin" };
  }
}

export default async function EditCertificationPage({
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
      <CertificationForm initialCertification={cert} mode="edit" />
    </div>
  );
}


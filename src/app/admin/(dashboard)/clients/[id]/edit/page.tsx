import { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma, { withPrismaRetry } from "@/lib/prisma";
import { PartnerForm } from "../../components/PartnerForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  try {
    const { id } = await params;
    const numId = parseInt(id, 10);
    if (isNaN(numId)) return { title: "Edit Klien | Horizon Admin" };

    const partner = await withPrismaRetry(() =>
      prisma.partner.findUnique({
        where: { id: numId },
        select: { name: true, industry: true },
      })
    );

    return {
      title: partner
        ? `Edit: ${partner.name} | Horizon Admin`
        : "Edit Klien | Horizon Admin",
      description: "Perbarui informasi klien, logo brand, dan lingkup kerjasama.",
    };
  } catch (error) {
    console.error("Failed to generate metadata for client edit:", error);
    return { title: "Edit Klien | Horizon Admin" };
  }
}

export default async function EditClientPage({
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

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <PartnerForm initialPartner={partner as any} mode="edit" />
    </div>
  );
}

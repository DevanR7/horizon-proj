import prisma from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { CertificatesPublicClient } from "./components";
import type { PublicCertificationItem, ProfileDTO } from "./types";
import { getPageHeader } from "@/lib/page-headers";

export const revalidate = 60;

export const metadata = {
  title: "Certificates & Credentials | Horizon Monograph",
  description:
    "Curated registry of official certifications, professional licenses, and accredited engineering competencies.",
};

export default async function CertificatesPage() {
  const [dbCerts, profileData, pageHeader] = await Promise.all([
    prisma.certification.findMany({
      orderBy: [{ order: "asc" }, { issueDate: "desc" }],
    }),
    prisma.profile.findFirst({
      select: {
        name: true,
        cvUrl: true,
        email: true,
      },
    }),
    getPageHeader("certificates"),
  ]);

  const profile: ProfileDTO | null = profileData
    ? {
        name: profileData.name,
        cvUrl: profileData.cvUrl,
        email: profileData.email,
      }
    : null;

  const certifications: PublicCertificationItem[] = dbCerts.map((c) => ({
    id: c.id,
    type: (c.type as any) || "CERTIFICATION",
    name: c.name,
    issuer: c.issuer,
    issueDate: c.issueDate instanceof Date ? c.issueDate.toISOString() : new Date(c.issueDate).toISOString(),
    expiryDate: c.expiryDate
      ? c.expiryDate instanceof Date
        ? c.expiryDate.toISOString()
        : new Date(c.expiryDate).toISOString()
      : null,
    doesNotExpire: c.doesNotExpire,
    credentialId: c.credentialId,
    credentialUrl: c.credentialUrl,
    fileUrl: c.fileUrl,
    category: c.category,
    skills: c.skills,
    description: c.description,
    order: c.order,
    isFeatured: c.isFeatured,
  }));

  return (
    <PortfolioShell showGradientWaves={true}>
      <CertificatesPublicClient
        certifications={certifications}
        profile={profile}
        header={pageHeader}
      />
    </PortfolioShell>
  );
}

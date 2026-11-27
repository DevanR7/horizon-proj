import prisma, { isBuildPhase } from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { CertificatesPublicClient } from "./components";
import type { PublicCertificationItem, ProfileDTO } from "./types";
import { getPageHeader } from "@/lib/page-headers";
import { stripHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata() {
  try {
    const pageHeader = await getPageHeader("certificates");
    return {
      title: "Certificates",
      description:
        stripHtml(pageHeader.subheading) ||
        "Dokumentasi resmi sertifikasi profesi, lisensi kompetensi teknik, spesialisasi arsitektur cloud, serta sertifikat pembelajaran berkelanjutan yang telah terverifikasi keabsahannya.",
      openGraph: {
        title: "Horizon | Certificates",
        description:
          stripHtml(pageHeader.subheading) ||
          "Dokumentasi resmi sertifikasi profesi, lisensi kompetensi teknik, spesialisasi arsitektur cloud, serta sertifikat pembelajaran berkelanjutan yang telah terverifikasi keabsahannya.",
      },
    };
  } catch {
    return {
      title: "Certificates",
      description:
        "Dokumentasi resmi sertifikasi profesi, lisensi kompetensi teknik, spesialisasi arsitektur cloud, serta sertifikat pembelajaran berkelanjutan yang telah terverifikasi keabsahannya.",
      openGraph: {
        title: "Horizon | Certificates",
        description:
          "Dokumentasi resmi sertifikasi profesi, lisensi kompetensi teknik, spesialisasi arsitektur cloud, serta sertifikat pembelajaran berkelanjutan yang telah terverifikasi keabsahannya.",
      },
    };
  }
}

export default async function CertificatesPage() {
  const fetchCerts = async (): Promise<any[]> => {
    try {
      return await prisma.certification.findMany({
        orderBy: [{ order: "asc" }, { issueDate: "desc" }],
      });
    } catch (error) {
      if (isBuildPhase()) {
        console.warn("[CertificatesPage] Database unavailable during build:", error);
        return [];
      }
      throw error;
    }
  };

  const [dbCerts, profileData, pageHeader] = await Promise.all([
    fetchCerts(),
    getProfile(),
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
    issueDate:
      c.issueDate instanceof Date
        ? c.issueDate.toISOString()
        : new Date(c.issueDate).toISOString(),
    expiryDate: c.expiryDate
      ? c.expiryDate instanceof Date
        ? c.expiryDate.toISOString()
        : new Date(c.expiryDate).toISOString()
      : null,
    doesNotExpire: Boolean(c.doesNotExpire),
    credentialId: c.credentialId,
    credentialUrl: c.credentialUrl,
    fileUrl: c.fileUrl,
    category: c.category,
    skills: c.skills,
    description: c.description,
    order: c.order ?? 0,
    isFeatured: Boolean(c.isFeatured),
  }));

  return (
    <PortfolioShell showBeams={true} showScanner={false} themeScheme="monochrome">
      <CertificatesPublicClient
        certifications={certifications}
        profile={profile}
        header={pageHeader}
      />
    </PortfolioShell>
  );
}

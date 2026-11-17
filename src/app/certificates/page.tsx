import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { CertificatesPublicClient } from "./components";
import type { PublicCertificationItem, ProfileDTO } from "./types";
import { getPageHeader } from "@/lib/page-headers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata() {
  try {
    const pageHeader = await getPageHeader("certificates");
    return {
      title: `${pageHeader.heading || "Sertifikasi & Kredensial"} | Horizon`,
      description:
        pageHeader.subheading ||
        "Dokumentasi resmi sertifikasi profesi, lisensi kompetensi teknik, spesialisasi arsitektur cloud, serta sertifikat pembelajaran berkelanjutan yang telah terverifikasi keabsahannya.",
    };
  } catch {
    return {
      title: "Sertifikasi & Kredensial | Horizon",
      description:
        "Dokumentasi resmi sertifikasi profesi, lisensi kompetensi teknik, spesialisasi arsitektur cloud, serta sertifikat pembelajaran berkelanjutan yang telah terverifikasi keabsahannya.",
    };
  }
}

export default async function CertificatesPage() {
  const fetchCerts = async (): Promise<any[]> => {
    try {
      const queryPromise = prisma.certification.findMany({
        orderBy: [{ order: "asc" }, { issueDate: "desc" }],
      });
      const timeoutPromise = new Promise<any[]>((resolve) =>
        setTimeout(() => {
          console.warn("[CertificatesPage] Database query exceeded 12000ms timeout, returning empty array.");
          resolve([]);
        }, 12000)
      );
      return await Promise.race([queryPromise, timeoutPromise]);
    } catch (error) {
      console.warn(
        "[CertificatesPage] Failed to fetch certifications from database:",
        error instanceof Error ? error.message : error
      );
      return [];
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
    <PortfolioShell showScanner={false} themeScheme="monochrome">
      <CertificatesPublicClient
        certifications={certifications}
        profile={profile}
        header={pageHeader}
      />
    </PortfolioShell>
  );
}

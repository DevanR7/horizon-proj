import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ActivitiesPublicClient } from "./components";
import type { PublicActivityItem, ProfileDTO } from "./types";
import { getPageHeader } from "@/lib/page-headers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Organisasi & Aktivitas | Horizon Monograph",
  description:
    "Arsip kurasi kepemimpinan struktural, organisasi kemahasiswaan, kepanitiaan program, dan aktivitas komunitas yang terintegrasi langsung dengan database.",
};

export default async function ActivitiesPage() {
  const fetchActivities = async (): Promise<any[]> => {
    try {
      const queryPromise = prisma.activity.findMany({
        orderBy: [{ order: "asc" }, { startDate: "desc" }],
      });
      const timeoutPromise = new Promise<any[]>((resolve) =>
        setTimeout(() => {
          console.warn("[ActivitiesPage] Database query exceeded 12000ms timeout, returning empty array.");
          resolve([]);
        }, 12000)
      );
      return await Promise.race([queryPromise, timeoutPromise]);
    } catch (error) {
      console.warn("[ActivitiesPage] Failed to fetch activities from database:", error instanceof Error ? error.message : error);
      return [];
    }
  };

  const [dbActivities, profileData, pageHeader] = await Promise.all([
    fetchActivities(),
    getProfile(),
    getPageHeader("activities"),
  ]);

  const profile: ProfileDTO | null = profileData
    ? {
        name: profileData.name,
        cvUrl: profileData.cvUrl,
        email: profileData.email,
      }
    : null;

  const activities: PublicActivityItem[] = dbActivities.map((a) => ({
    id: a.id,
    title: a.title,
    type: a.type,
    organization: a.organization,
    role: a.role,
    location: a.location,
    startDate:
      a.startDate instanceof Date
        ? a.startDate.toISOString()
        : new Date(a.startDate).toISOString(),
    endDate: a.endDate
      ? a.endDate instanceof Date
        ? a.endDate.toISOString()
        : new Date(a.endDate).toISOString()
      : null,
    isCurrent: a.isCurrent,
    description: a.description,
    attachmentUrl: a.attachmentUrl,
    attachmentName: a.attachmentName,
    skills: a.skills,
    linkUrl: a.linkUrl,
    order: a.order,
    isFeatured: a.isFeatured,
  }));

  return (
    <PortfolioShell showScanner={false} themeScheme="monochrome">
      <ActivitiesPublicClient
        activities={activities}
        profile={profile}
        header={pageHeader}
      />
    </PortfolioShell>
  );
}

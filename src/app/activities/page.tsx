import prisma from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ActivitiesPublicClient } from "./components";
import type { PublicActivityItem, ProfileDTO } from "./types";
import { getPageHeader } from "@/lib/page-headers";

export const revalidate = 60;

export const metadata = {
  title: "Activity & Leadership | Horizon Monograph",
  description:
    "Chronicle of student governance, technical community organizing, academic symposia, and public leadership initiatives.",
};

export default async function ActivitiesPage() {
  const [dbActivities, profileData, pageHeader] = await Promise.all([
    prisma.activity.findMany({
      orderBy: [{ order: "asc" }, { startDate: "desc" }],
    }),
    prisma.profile.findFirst({
      select: {
        name: true,
        cvUrl: true,
        email: true,
      },
    }),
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
    <PortfolioShell showGradientWaves={true}>
      <ActivitiesPublicClient
        activities={activities}
        profile={profile}
        header={pageHeader}
      />
    </PortfolioShell>
  );
}

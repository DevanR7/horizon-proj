import prisma, { isBuildPhase } from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ExperiencePublicClient } from "./components";
import type { ExperienceItemDTO, ProfileDTO } from "./types";
import { getPageHeader } from "@/lib/page-headers";
import { stripHtml } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata() {
  try {
    const pageHeader = await getPageHeader("experience");
    return {
      title: "Experience",
      description:
        stripHtml(pageHeader.subheading) ||
        "Chronological documentation of production software engineering, systems architecture, academic foundations, and organizational leadership.",
      openGraph: {
        title: "Horizon | Experience",
        description:
          stripHtml(pageHeader.subheading) ||
          "Chronological documentation of production software engineering, systems architecture, academic foundations, and organizational leadership.",
      },
    };
  } catch {
    return {
      title: "Experience",
      description:
        "Chronological documentation of production software engineering, systems architecture, academic foundations, and organizational leadership.",
      openGraph: {
        title: "Horizon | Experience",
        description:
          "Chronological documentation of production software engineering, systems architecture, academic foundations, and organizational leadership.",
      },
    };
  }
}

export default async function ExperiencePage() {
  const fetchExperiences = async (): Promise<any[]> => {
    try {
      return await prisma.experience.findMany({
        orderBy: [{ order: "asc" }, { startDate: "desc" }],
      });
    } catch (error) {
      if (isBuildPhase()) {
        console.warn("[ExperiencePage] Database unavailable during build:", error);
        return [];
      }
      throw error;
    }
  };

  const fetchActivities = async (): Promise<any[]> => {
    try {
      return await prisma.activity.findMany({
        orderBy: [{ order: "asc" }, { startDate: "desc" }],
      });
    } catch (error) {
      if (isBuildPhase()) {
        console.warn("[ExperiencePage] Database unavailable during build:", error);
        return [];
      }
      throw error;
    }
  };

  const [experiences, activities, profileData, pageHeader] = await Promise.all([
    fetchExperiences(),
    fetchActivities(),
    getProfile(),
    getPageHeader("experience"),
  ]);

  const profile: ProfileDTO | null = profileData
    ? {
        cvUrl: profileData.cvUrl,
        availability: profileData.availability,
        experienceHeading: profileData.experienceHeading,
        experienceHeadingId: profileData.experienceHeadingId,
        experienceDesc: profileData.experienceDesc,
        experienceDescId: profileData.experienceDescId,
      }
    : null;

  const serializeExperience = (item: any): ExperienceItemDTO => ({
    id: item.id,
    type: item.type,
    employmentType: item.employmentType ?? (item.type === "WORK" ? "FULL_TIME" : null),
    position: item.position,
    institution: item.institution,
    location: item.location,
    startDate:
      item.startDate instanceof Date
        ? item.startDate.toISOString()
        : new Date(item.startDate).toISOString(),
    endDate: item.endDate
      ? item.endDate instanceof Date
        ? item.endDate.toISOString()
        : new Date(item.endDate).toISOString()
      : null,
    isCurrent: Boolean(item.isCurrent),
    description: item.description,
    order: item.order ?? 0,
  });

  const serializeActivity = (item: any): ExperienceItemDTO => ({
    // Negative ID avoids key collisions with positive Experience.id values
    id: -Math.abs(item.id),
    type: "ORGANIZATION",
    employmentType: null,
    position: item.title,
    institution: item.organization,
    location: item.location ?? null,
    startDate:
      item.startDate instanceof Date
        ? item.startDate.toISOString()
        : new Date(item.startDate).toISOString(),
    endDate: item.endDate
      ? item.endDate instanceof Date
        ? item.endDate.toISOString()
        : new Date(item.endDate).toISOString()
      : null,
    isCurrent: Boolean(item.isCurrent),
    description: item.description ?? null,
    order: item.order ?? 0,
    activityType: item.type ?? "ORGANIZATION",
    activityRole: item.role ?? null,
    skillsRaw: item.skills ?? null,
    attachmentUrl: item.attachmentUrl ?? null,
    attachmentName: item.attachmentName ?? null,
    linkUrl: item.linkUrl ?? null,
    isFeatured: Boolean(item.isFeatured),
  });

  const allExperienceItems = experiences.map(serializeExperience);
  const workExperiences = allExperienceItems.filter((e) => e.type === "WORK");
  const educationExperiences = allExperienceItems.filter((e) => e.type === "EDUCATION");

  const mergedOrganizations = [
    ...allExperienceItems.filter((e) => e.type === "ORGANIZATION"),
    ...activities.map(serializeActivity),
  ].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
  });

  return (
    <PortfolioShell showDotGrid={true} showScanner={false} themeScheme="monochrome">
      <ExperiencePublicClient
        header={pageHeader}
        workExperiences={workExperiences}
        educationExperiences={educationExperiences}
        organizationExperiences={mergedOrganizations}
        profile={profile}
      />
    </PortfolioShell>
  );
}

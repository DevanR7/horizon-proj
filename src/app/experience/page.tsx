import prisma from "@/lib/prisma";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ExperiencePublicClient } from "./components";
import type { ExperienceItemDTO, ProfileDTO } from "./types";
import { FALLBACK_WORKS, FALLBACK_EDUCATION } from "./constants";
import { getPageHeader } from "@/lib/page-headers";

export const revalidate = 60;

export const metadata = {
  title: "Experience & Timeline | Horizon",
  description:
    "Production track record, roles, systems engineering milestones, and academic credentials.",
};

export default async function ExperiencePage() {
  const [experiences, profileData, pageHeader] = await Promise.all([
    prisma.experience.findMany({
      orderBy: [{ order: "asc" }, { startDate: "desc" }],
    }),
    prisma.profile.findFirst({
      select: {
        cvUrl: true,
        availability: true,
        experienceHeading: true,
        experienceHeadingId: true,
        experienceDesc: true,
        experienceDescId: true,
      },
    }),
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

  const serializeItem = (item: any): ExperienceItemDTO => ({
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

  const allItems = experiences.map(serializeItem);

  const rawWork = allItems.filter((e) => e.type === "WORK");
  const rawEducation = allItems.filter((e) => e.type === "EDUCATION");
  const rawOrganization = allItems.filter((e) => e.type === "ORGANIZATION");

  const workExperiences = rawWork.length > 0 ? rawWork : FALLBACK_WORKS;
  const educationExperiences =
    rawEducation.length > 0 ? rawEducation : FALLBACK_EDUCATION;
  const organizationExperiences = rawOrganization;

  return (
    <PortfolioShell showGradientWaves={true}>
      <ExperiencePublicClient
        header={pageHeader}
        workExperiences={workExperiences}
        educationExperiences={educationExperiences}
        organizationExperiences={organizationExperiences}
        profile={profile}
      />
    </PortfolioShell>
  );
}

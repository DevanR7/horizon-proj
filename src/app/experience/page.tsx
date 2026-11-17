import prisma from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { ExperiencePublicClient } from "./components";
import type { ExperienceItemDTO, ProfileDTO } from "./types";
import { getPageHeader } from "@/lib/page-headers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata() {
  try {
    const pageHeader = await getPageHeader("experience");
    return {
      title: `${pageHeader.heading || "Experience & Trajectory"} | Horizon`,
      description:
        pageHeader.subheading ||
        "Chronological documentation of production software engineering, systems architecture, and academic foundations.",
    };
  } catch {
    return {
      title: "Experience & Trajectory | Horizon",
      description:
        "Chronological documentation of production software engineering, systems architecture, and academic foundations.",
    };
  }
}

export default async function ExperiencePage() {
  const fetchExperiences = async (): Promise<any[]> => {
    try {
      const queryPromise = prisma.experience.findMany({
        orderBy: [{ order: "asc" }, { startDate: "desc" }],
      });
      // Safety timeout for remote database connection
      const timeoutPromise = new Promise<any[]>((resolve) =>
        setTimeout(() => {
          console.warn("[ExperiencePage] Database query exceeded 12000ms timeout.");
          resolve([]);
        }, 12000)
      );
      return await Promise.race([queryPromise, timeoutPromise]);
    } catch (error) {
      console.warn(
        "[ExperiencePage] Database query failed:",
        error instanceof Error ? error.message : error
      );
      return [];
    }
  };

  const [experiences, profileData, pageHeader] = await Promise.all([
    fetchExperiences(),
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

  // Pure real data connected with DB & Admin panel
  const workExperiences = rawWork;
  const educationExperiences = rawEducation;
  const organizationExperiences = rawOrganization;

  return (
    <PortfolioShell showScanner={false} themeScheme="monochrome">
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

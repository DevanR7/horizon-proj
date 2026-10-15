import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { getPageHeader } from "@/lib/page-headers";
import { ExperienceClient } from "./ExperienceClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Experience",
};

export default async function AdminExperiencePage() {
  const [experiences, profile, pageHeader] = await Promise.all([
    prisma.experience.findMany({
      orderBy: [{ order: "asc" }, { startDate: "desc" }],
    }),
    prisma.profile.findFirst({
      select: {
        experienceHeading: true,
        experienceHeadingId: true,
        experienceDesc: true,
        experienceDescId: true,
      },
    }),
    getPageHeader("experience"),
  ]);

  return (
    <ExperienceClient
      initialExperiences={experiences}
      initialPageHeader={pageHeader}
      initialHeader={{
        experienceHeading: profile?.experienceHeading || null,
        experienceHeadingId: profile?.experienceHeadingId || null,
        experienceDesc: profile?.experienceDesc || null,
        experienceDescId: profile?.experienceDescId || null,
      }}
    />
  );
}


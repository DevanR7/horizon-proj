import type { PageHeaderItem } from "@/lib/page-headers-types";

export interface ExperienceItemDTO {
  id: number;
  type: "WORK" | "EDUCATION" | "ORGANIZATION";
  employmentType?: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE" | null;
  position: string;
  institution: string;
  location: string | null;
  startDate: string; // ISO string
  endDate: string | null; // ISO string
  isCurrent: boolean;
  description: string | null;
  order: number;
}

export interface ProfileDTO {
  cvUrl?: string | null;
  availability?: string | null;
  experienceHeading?: string | null;
  experienceHeadingId?: string | null;
  experienceDesc?: string | null;
  experienceDescId?: string | null;
}

export interface ExperiencePublicClientProps {
  workExperiences: ExperienceItemDTO[];
  educationExperiences: ExperienceItemDTO[];
  organizationExperiences: ExperienceItemDTO[];
  profile: ProfileDTO | null;
  header?: PageHeaderItem;
}

export type TabKey = "all" | "work" | "education" | "organization";

// Helper for formatting period
export function formatExperiencePeriod(
  startDateStr: string,
  endDateStr: string | null,
  isCurrent: boolean,
  lang: "id" | "en",
  type: "WORK" | "EDUCATION" | "ORGANIZATION"
) {
  const start = new Date(startDateStr);
  const end = isCurrent || !endDateStr ? null : new Date(endDateStr);
  const locale = lang === "id" ? "id-ID" : "en-US";

  const startFormatted = !isNaN(start.getTime())
    ? start.toLocaleDateString(locale, { month: "short", year: "numeric", timeZone: "UTC" })
    : "";

  let endFormatted = "";
  if (isCurrent || !endDateStr) {
    if (type === "EDUCATION") {
      endFormatted = lang === "id" ? "Sekarang (Sedang Berjalan)" : "Present (In Progress)";
    } else {
      endFormatted = lang === "id" ? "Sekarang" : "Present";
    }
  } else if (end && !isNaN(end.getTime())) {
    endFormatted = end.toLocaleDateString(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  }

  return { startFormatted, endFormatted };
}

// Helper for calculating tenure duration
export function calculateDurationText(
  startDateStr: string,
  endDateStr: string | null,
  isCurrent: boolean,
  lang: "id" | "en"
): string {
  const start = new Date(startDateStr);
  const end = isCurrent || !endDateStr ? new Date() : new Date(endDateStr);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return "";

  let totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1;

  if (totalMonths <= 0) totalMonths = 1;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (lang === "id") {
    if (years === 0) return `${months} bln`;
    if (months === 0) return `${years} thn`;
    return `${years} thn ${months} bln`;
  } else {
    const yrLabel = years > 1 ? "yrs" : "yr";
    const moLabel = months > 1 ? "mos" : "mo";
    if (years === 0) return `${months} ${moLabel}`;
    if (months === 0) return `${years} ${yrLabel}`;
    return `${years} ${yrLabel} ${months} ${moLabel}`;
  }
}

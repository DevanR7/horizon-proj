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
  // Optional fields for merged Activity records
  activityType?: string | null;
  activityRole?: string | null;
  skillsRaw?: string | null;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  linkUrl?: string | null;
  isFeatured?: boolean;
}

export interface ProfileDTO {
  cvUrl?: string | null;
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

export type TabKey = "all" | "work" | "internship" | "education" | "organization";

export type EngagementFilter = "ALL" | "FULL_TIME" | "CONTRACT" | "FREELANCE";

export type ActivityCategoryKey =
  | "ORGANIZATION"
  | "CAMPUS_EVENT"
  | "ACADEMIC"
  | "VOLUNTEER"
  | "COMPETITION"
  | "OTHER";

export const ACTIVITY_CATEGORY_ORDER: ActivityCategoryKey[] = [
  "ORGANIZATION",
  "CAMPUS_EVENT",
  "ACADEMIC",
  "VOLUNTEER",
  "COMPETITION",
  "OTHER",
];

export const ACTIVITY_CATEGORY_META: Record<
  ActivityCategoryKey,
  {
    titleId: string;
    titleEn: string;
    shortId: string;
    shortEn: string;
  }
> = {
  ORGANIZATION: {
    titleId: "Kepemimpinan & Organisasi",
    titleEn: "Leadership & Organizations",
    shortId: "Organisasi",
    shortEn: "Organizations",
  },
  CAMPUS_EVENT: {
    titleId: "Kepanitiaan & Event Kampus",
    titleEn: "Committees & Campus Events",
    shortId: "Kepanitiaan & Event",
    shortEn: "Committees & Events",
  },
  ACADEMIC: {
    titleId: "Akademik & Asistensi Lab",
    titleEn: "Academic & Lab Assistantships",
    shortId: "Akademik & Lab",
    shortEn: "Academic & Lab",
  },
  VOLUNTEER: {
    titleId: "Relawan & Pengabdian Masyarakat",
    titleEn: "Volunteering & Community Service",
    shortId: "Relawan & Sosial",
    shortEn: "Volunteering",
  },
  COMPETITION: {
    titleId: "Kompetisi & Delegasi",
    titleEn: "Competitions & Delegations",
    shortId: "Kompetisi",
    shortEn: "Competitions",
  },
  OTHER: {
    titleId: "Aktivitas Lainnya",
    titleEn: "Other Activities",
    shortId: "Lainnya",
    shortEn: "Other",
  },
};

export function getOrganizationCategoryKey(item: ExperienceItemDTO): ActivityCategoryKey {
  const raw = item.activityType?.toUpperCase();
  if (!raw) return "ORGANIZATION";
  if (
    raw === "ORGANIZATION" ||
    raw === "CAMPUS_EVENT" ||
    raw === "ACADEMIC" ||
    raw === "VOLUNTEER" ||
    raw === "COMPETITION" ||
    raw === "OTHER"
  ) {
    return raw;
  }
  return "OTHER";
}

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
      endFormatted = lang === "id" ? "Sekarang" : "Present";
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

// Year span helper for section header (e.g. "2020 - Sekarang")
export function getSectionYearSpan(items: ExperienceItemDTO[], isId = true): string {
  if (items.length === 0) return "";
  const startYears = items
    .map((i) => new Date(i.startDate).getFullYear())
    .filter((y) => !isNaN(y));
  if (startYears.length === 0) return "";
  const minYear = Math.min(...startYears);

  const hasCurrent = items.some((i) => i.isCurrent || !i.endDate);
  if (hasCurrent) {
    return `${minYear} - ${isId ? "Sekarang" : "Present"}`;
  }

  const endYears = items
    .map((i) => (i.endDate ? new Date(i.endDate).getFullYear() : minYear))
    .filter((y) => !isNaN(y));
  const maxYear = Math.max(...endYears);
  return minYear === maxYear ? `${minYear}` : `${minYear} - ${maxYear}`;
}

// Common technology list for smart badge extraction
const TECH_KEYWORDS = [
  "Go (Golang)", "Golang", "Go", "TypeScript", "JavaScript", "React / Next.js", "React", "Next.js", "Vue",
  "Node.js / Express", "Node.js", "Express", "NestJS", "Java", "Spring Boot", "Python", "FastAPI", "Django",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Kafka", "Apache Kafka", "Docker",
  "Kubernetes", "AWS RDS", "AWS", "GCP", "Azure", "gRPC", "GraphQL", "REST API",
  "Tailwind CSS", "Storybook", "CI/CD", "GitHub Actions", "Prisma", "Microservices",
  "eBPF", "Elasticsearch", "RabbitMQ", "Linux", "Git", "Chart.js"
];

export function extractExperienceMetadata(item: ExperienceItemDTO, isId = true): {
  tags: string[];
  badge: string;
} {
  const rawText = `${item.position} ${item.institution} ${item.description || ""}`;
  const foundTags: string[] = [];

  if (item.skillsRaw) {
    const customSkills = item.skillsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const skill of customSkills) {
      if (!foundTags.some((t) => t.toLowerCase() === skill.toLowerCase())) {
        foundTags.push(skill);
      }
      if (foundTags.length >= 5) break;
    }
  }

  for (const kw of TECH_KEYWORDS) {
    if (foundTags.length >= 5) break;
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    if (regex.test(rawText)) {
      const display = kw === "Golang" ? "Go (Golang)" : kw;
      if (!foundTags.some((t) => t.toLowerCase() === display.toLowerCase())) {
        foundTags.push(display);
      }
    }
  }

  // Derive contextual badge
  let badge = "";
  if (item.type === "EDUCATION") {
    if (/cum laude/i.test(rawText)) badge = "Cum Laude";
    else if (/sarjana|s\.kom|b\.s\.|bachelor/i.test(rawText)) badge = isId ? "Strata-1" : "Bachelor Degree";
    else if (/magister|m\.s\.|master/i.test(rawText)) badge = isId ? "Strata-2" : "Master Degree";
    else if (/sma|smk|high school/i.test(rawText)) badge = isId ? "Pendidikan Menengah" : "Secondary School";
    else badge = isId ? "Pendidikan Formal" : "Formal Degree";
  } else if (item.type === "ORGANIZATION") {
    if (item.activityRole) {
      badge = item.activityRole;
    } else if (item.activityType === "CAMPUS_EVENT") {
      badge = isId ? "Kepanitiaan & Event" : "Committees & Events";
    } else if (item.activityType === "ACADEMIC") {
      badge = isId ? "Akademik & Riset" : "Academic & Research";
    } else if (item.activityType === "VOLUNTEER") {
      badge = isId ? "Komunitas & Relawan" : "Community & Volunteer";
    } else if (item.activityType === "COMPETITION") {
      badge = isId ? "Kompetisi & Delegasi" : "Competitions";
    } else {
      badge = isId ? "Organisasi" : "Organization";
    }
  } else {
    if (/lead|principal|head/i.test(item.position)) badge = "Leadership";
    else if (/senior/i.test(item.position)) badge = "Senior";
    else if (item.employmentType === "INTERNSHIP") badge = isId ? "Magang / Intern" : "Internship";
    else if (item.employmentType === "CONTRACT") badge = isId ? "Kontrak" : "Contract";
    else if (item.employmentType === "FREELANCE") badge = "Freelance";
    else if (/core|backend|infrastructure|payment/i.test(rawText)) badge = "Core Systems";
    else if (/frontend|web|ui/i.test(rawText)) badge = "Web Experience";
    else badge = isId ? "Penuh Waktu" : "Full-time";
  }

  return { tags: foundTags, badge };
}

// Sanitization & cleaner for HTML rich-text
export function cleanHtml(rawHtml: string | null | undefined): string {
  if (!rawHtml) return "";
  return rawHtml
    .replace(/<source-(?:footnote|inline-chip|carousel-inline)[\s\S]*?<\/[^>]+>/gi, "")
    .replace(/<source-(?:footnote|inline-chip|carousel-inline)[^>]*\/?>/gi, "")
    .replace(/<sources-carousel-inline[\s\S]*?<\/sources-carousel-inline>/gi, "")
    .replace(/<!---->/g, "")
    .replace(/\s*(?:data-path-to-node|data-index-in-node|id)="[^"]*"/gi, "")
    .replace(/\s*(?:_nghost-[^=]+|_ngcontent-[^=]+)="[^"]*"/gi, "")
    // Strip foreign font-family overrides so typography stays cohesive (Plus Jakarta Sans / Geist)
    .replace(/font-family\s*:\s*[^;"]+;?/gi, "")
    .replace(/<p>\s*<\/p>/gi, "")
    .replace(/<span>\s*<\/span>/gi, "")
    .trim();
}

// Formatter to support both rich HTML and raw bullet plain texts
export function formatDescriptionHtml(rawDesc: string | null | undefined): string {
  const cleaned = cleanHtml(rawDesc);
  if (!cleaned) return "";

  // If already contains HTML paragraph or list tags, return as is
  if (/<(p|ul|ol|li|div|blockquote)[\s>]/i.test(cleaned)) {
    return cleaned;
  }

  // Format plain text with bullet points (- or * or •) into HTML
  const lines = cleaned.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const htmlParts: string[] = [];
  let inBulletList = false;

  for (const line of lines) {
    const isBullet = /^[•\-*]\s+/.test(line);
    if (isBullet) {
      if (!inBulletList) {
        htmlParts.push("<ul>");
        inBulletList = true;
      }
      const itemContent = line.replace(/^[•\-*]\s+/, "");
      htmlParts.push(`<li>${itemContent}</li>`);
    } else {
      if (inBulletList) {
        htmlParts.push("</ul>");
        inBulletList = false;
      }
      htmlParts.push(`<p>${line}</p>`);
    }
  }

  if (inBulletList) {
    htmlParts.push("</ul>");
  }

  return htmlParts.join("");
}

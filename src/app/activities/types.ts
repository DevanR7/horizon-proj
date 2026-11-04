import React from "react";
import {
  Users2,
  Calendar,
  BookOpen,
  HeartHandshake,
  Trophy,
  Layers,
} from "lucide-react";
import type { PageHeaderItem } from "@/lib/page-headers-types";
import { isMonthOnlyDate } from "@/lib/date-utils";

export interface PublicActivityItem {
  id: number;
  title: string;
  type: string;
  organization: string;
  role: string | null;
  location: string | null;
  startDate: string; // ISO string
  endDate: string | null; // ISO string
  isCurrent: boolean;
  description: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  skills: string | null;
  linkUrl: string | null;
  order: number;
  isFeatured: boolean;
}

export interface ProfileDTO {
  name?: string | null;
  cvUrl?: string | null;
  email?: string | null;
}

export interface ActivitiesPublicClientProps {
  activities: PublicActivityItem[];
  profile: ProfileDTO | null;
  header?: PageHeaderItem;
}

export type ActivitySortCriteria = "latest" | "oldest" | "alpha";
export type ActivityViewMode = "timeline" | "grid";

export interface ActivityTypeMeta {
  labelId: string;
  labelEn: string;
  descriptionId: string;
  descriptionEn: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  badgeBg: string;
  dotBg: string;
}

export const TYPE_CONFIG: Record<string, ActivityTypeMeta> = {
  ORGANIZATION: {
    labelId: "Organisasi Mahasiswa & Profesi",
    labelEn: "Student & Professional Organizations",
    descriptionId: "Tata kelola organisasi, himpunan mahasiswa, badan eksekutif, dan dewan pengurus",
    descriptionEn: "Organizational governance, student associations, executive boards, and councils",
    icon: Users2,
    color: "text-mono-accent",
    badgeBg: "bg-mono-surface-muted text-mono-text-primary border-mono-border-subtle",
    dotBg: "bg-mono-text-primary",
  },
  CAMPUS_EVENT: {
    labelId: "Kepanitiaan & Event",
    labelEn: "Committees & Programs",
    descriptionId: "Kepanitiaan konferensi teknologi, summit nasional, hackathon, dan festival",
    descriptionEn: "Tech conference committees, national summits, hackathons, and festivals",
    icon: Calendar,
    color: "text-mono-accent",
    badgeBg: "bg-mono-surface-muted text-mono-text-primary border-mono-border-subtle",
    dotBg: "bg-mono-text-primary",
  },
  ACADEMIC: {
    labelId: "Akademik & Riset",
    labelEn: "Academic & Research",
    descriptionId: "Asisten pengajaran, riset laboratorium komputer, dan publikasi ilmiah",
    descriptionEn: "Teaching assistantships, computer lab research, and academic publications",
    icon: BookOpen,
    color: "text-mono-accent",
    badgeBg: "bg-mono-surface-muted text-mono-text-primary border-mono-border-subtle",
    dotBg: "bg-mono-text-primary",
  },
  VOLUNTEER: {
    labelId: "Komunitas & Relawan",
    labelEn: "Community & Open Source",
    descriptionId: "Inisiatif open source, pembinaan talenta digital, dan pengabdian masyarakat",
    descriptionEn: "Open source initiatives, digital talent mentoring, and community service",
    icon: HeartHandshake,
    color: "text-mono-accent",
    badgeBg: "bg-mono-surface-muted text-mono-text-primary border-mono-border-subtle",
    dotBg: "bg-mono-text-primary",
  },
  COMPETITION: {
    labelId: "Kompetisi & Delegasi",
    labelEn: "Competitions & Delegations",
    descriptionId: "Hackathon kompetitif, delegasi lomba nasional, dan tantangan inovasi",
    descriptionEn: "Competitive hackathons, university delegations, and innovation challenges",
    icon: Trophy,
    color: "text-mono-accent",
    badgeBg: "bg-mono-surface-muted text-mono-text-primary border-mono-border-subtle",
    dotBg: "bg-mono-text-primary",
  },
  OTHER: {
    labelId: "Aktivitas Lainnya",
    labelEn: "Other Initiatives",
    descriptionId: "Rekam jejak aktivitas, peran eksternal, dan inisiatif kepemimpinan lainnya",
    descriptionEn: "Activity records, external appointments, and other leadership initiatives",
    icon: Layers,
    color: "text-mono-accent",
    badgeBg: "bg-mono-surface-muted text-mono-text-primary border-mono-border-subtle",
    dotBg: "bg-mono-text-primary",
  },
};

export const TYPE_ORDER = [
  "ORGANIZATION",
  "CAMPUS_EVENT",
  "ACADEMIC",
  "VOLUNTEER",
  "COMPETITION",
  "OTHER",
];

export function formatDuration(
  startStr: string,
  endStr: string | null,
  isCurrent: boolean,
  isId: boolean
): string {
  try {
    const startDate = new Date(startStr);
    const endDate = isCurrent || !endStr ? new Date() : new Date(endStr);
    const totalMonths =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      (endDate.getMonth() - startDate.getMonth()) +
      1;
    if (totalMonths <= 0) return "";
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    if (years > 0 && months > 0) {
      return isId ? `${years} thn ${months} bln` : `${years} yr ${months} mo`;
    }
    if (years > 0) {
      return isId ? `${years} thn` : `${years} yr`;
    }
    return isId ? `${months} bln` : `${months} mo`;
  } catch {
    return "";
  }
}

export function formatDateRange(
  startStr: string,
  endStr: string | null,
  isCurrent: boolean,
  isId: boolean
): string {
  try {
    const startDate = new Date(startStr);
    const isStartMonthOnly = isMonthOnlyDate(startStr);

    const startFormatted = startDate.toLocaleDateString(isId ? "id-ID" : "en-US", {
      ...(!isStartMonthOnly ? { day: "numeric" } : {}),
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });

    if (isCurrent) {
      return `${startFormatted} — ${isId ? "Sekarang" : "Present"}`;
    }
    if (!endStr) {
      return startFormatted;
    }
    const endDate = new Date(endStr);
    const isEndMonthOnly = isMonthOnlyDate(endStr);

    const endFormatted = endDate.toLocaleDateString(isId ? "id-ID" : "en-US", {
      ...(!isEndMonthOnly ? { day: "numeric" } : {}),
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
    return `${startFormatted} — ${endFormatted}`;
  } catch {
    return "-";
  }
}

export function formatYearRange(
  startStr: string,
  endStr: string | null,
  isCurrent: boolean,
  isId: boolean
): string {
  try {
    const startYear = new Date(startStr).getFullYear();
    if (isCurrent) {
      return `${startYear} — ${isId ? "Sekarang" : "Present"}`;
    }
    if (!endStr) return `${startYear}`;
    const endYear = new Date(endStr).getFullYear();
    if (startYear === endYear) return `${startYear}`;
    return `${startYear} — ${endYear}`;
  } catch {
    return "-";
  }
}

/**
 * Split text or html description into individual bullet points for editorial monograph cards,
 * automatically filtering out raw section header lines (e.g. "Tanggung Jawab, Uraian... (Deskripsi)").
 */
export function parseDescriptionBullets(description: string | null | undefined): string[] {
  if (!description) return [];
  // Strip tags but preserve line breaks
  const raw = description
    .replace(/<\/(li|p|div|h[1-6])>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .trim();

  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    // Filter out obvious header/label lines that are not bullet items
    .filter((l) => {
      const trimmed = l.toLowerCase();
      if (l.endsWith(":")) return false;
      if (
        trimmed.startsWith("tanggung jawab") ||
        trimmed.startsWith("uraian program") ||
        trimmed.startsWith("deskripsi") ||
        trimmed.startsWith("job description") ||
        trimmed.startsWith("responsibilities") ||
        trimmed.includes("(deskripsi)")
      ) {
        return false;
      }
      return true;
    })
    .map((l) => l.replace(/^[\s•\-\*–—▸✓\d\.\)]+/, "").trim())
    .filter((l) => l.length > 0);

  if (lines.length > 0) return lines;
  return [raw];
}

export { stripHtml, isRichText } from "@/lib/utils";

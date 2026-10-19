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
    labelId: "Organisasi Mahasiswa",
    labelEn: "Student Organization",
    descriptionId: "Badan Eksekutif Mahasiswa (BEM), Himpunan Mahasiswa (HIMA), Senat & Unit Kegiatan",
    descriptionEn: "Student Executive Board, Student Associations, Senate & Student Activity Units",
    icon: Users2,
    color: "text-amber-600 dark:text-amber-400",
    badgeBg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40 text-amber-700 dark:text-amber-300",
    dotBg: "border-amber-500 text-amber-500",
  },
  CAMPUS_EVENT: {
    labelId: "Kepanitiaan & Event",
    labelEn: "Committees & Events",
    descriptionId: "Seminar Nasional, Workshop, Festival Kampus, Orientasi & Konferensi",
    descriptionEn: "National Seminars, Workshops, Campus Festivals, Orientations & Conferences",
    icon: Calendar,
    color: "text-sky-600 dark:text-sky-400",
    badgeBg: "bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/40 text-sky-700 dark:text-sky-300",
    dotBg: "border-sky-500 text-sky-500",
  },
  ACADEMIC: {
    labelId: "Akademik & Lab",
    labelEn: "Academic & Research Lab",
    descriptionId: "Asisten Dosen, Asisten Laboratorium Komputer & Riset Mahasiswa",
    descriptionEn: "Teaching Assistant, Computer Laboratory Assistant & Academic Research",
    icon: BookOpen,
    color: "text-purple-600 dark:text-purple-400",
    badgeBg: "bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/40 text-purple-700 dark:text-purple-300",
    dotBg: "border-purple-500 text-purple-500",
  },
  VOLUNTEER: {
    labelId: "Relawan & Sosial",
    labelEn: "Volunteer & Community Outreach",
    descriptionId: "Pengabdian Masyarakat, Bakti Sosial, Tanggap Bencana & Kemanusiaan",
    descriptionEn: "Community Service, Social Action, Disaster Response & Humanitarian Causes",
    icon: HeartHandshake,
    color: "text-emerald-600 dark:text-emerald-400",
    badgeBg: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-300",
    dotBg: "border-emerald-500 text-emerald-500",
  },
  COMPETITION: {
    labelId: "Kompetisi & Prestasi",
    labelEn: "Competitions & Delegations",
    descriptionId: "Hackathon, Lomba Karya Tulis Ilmiah, Delegasi Prestasi Kampus",
    descriptionEn: "Hackathons, Scientific Writing Competitions, Official Campus Delegations",
    icon: Trophy,
    color: "text-rose-600 dark:text-rose-400",
    badgeBg: "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/40 text-rose-700 dark:text-rose-300",
    dotBg: "border-rose-500 text-rose-500",
  },
  OTHER: {
    labelId: "Kegiatan Lainnya",
    labelEn: "Other Initiatives",
    descriptionId: "Rekam jejak aktivitas, peran eksternal, dan inisiatif kepemimpinan lainnya",
    descriptionEn: "Activity records, external appointments, and other leadership initiatives",
    icon: Layers,
    color: "text-stone-600 dark:text-stone-400",
    badgeBg: "bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300",
    dotBg: "border-stone-400 text-stone-500",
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

export { stripHtml, isRichText } from "@/lib/utils";

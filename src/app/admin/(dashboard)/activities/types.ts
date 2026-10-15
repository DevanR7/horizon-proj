export interface ActivityItem {
  id: number;
  title: string;
  type: string;
  organization: string;
  role: string | null;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  description: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  skills: string | null;
  linkUrl: string | null;
  order: number;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ActivityTypeFilter =
  | "ALL"
  | "ORGANIZATION"
  | "CAMPUS_EVENT"
  | "ACADEMIC"
  | "VOLUNTEER"
  | "COMPETITION"
  | "OTHER";

import { Translations } from "@/lib/i18n/types";

export const ACTIVITY_TYPE_LABELS: Record<string, { label: string; color: string; badgeBg: string }> = {
  ORGANIZATION: {
    label: "Organisasi Mahasiswa",
    color: "text-amber-600 dark:text-amber-400",
    badgeBg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40",
  },
  CAMPUS_EVENT: {
    label: "Kepanitiaan & Acara",
    color: "text-sky-600 dark:text-sky-400",
    badgeBg: "bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/40",
  },
  ACADEMIC: {
    label: "Akademik & Lab",
    color: "text-purple-600 dark:text-purple-400",
    badgeBg: "bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/40",
  },
  VOLUNTEER: {
    label: "Relawan & Sosial",
    color: "text-emerald-600 dark:text-emerald-400",
    badgeBg: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40",
  },
  COMPETITION: {
    label: "Kompetisi & Prestasi",
    color: "text-rose-600 dark:text-rose-400",
    badgeBg: "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/40",
  },
  OTHER: {
    label: "Kegiatan Lainnya",
    color: "text-zinc-600 dark:text-zinc-400",
    badgeBg: "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800",
  },
};

export function getActivityTypeLabels(t: Translations): Record<string, { label: string; color: string; badgeBg: string }> {
  return {
    ORGANIZATION: {
      label: t.admin.activities.catOrgLabel,
      color: "text-amber-600 dark:text-amber-400",
      badgeBg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40",
    },
    CAMPUS_EVENT: {
      label: t.admin.activities.catEventLabel,
      color: "text-sky-600 dark:text-sky-400",
      badgeBg: "bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/40",
    },
    ACADEMIC: {
      label: t.admin.activities.catAcademicLabel,
      color: "text-purple-600 dark:text-purple-400",
      badgeBg: "bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/40",
    },
    VOLUNTEER: {
      label: t.admin.activities.catVolunteerLabel,
      color: "text-emerald-600 dark:text-emerald-400",
      badgeBg: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40",
    },
    COMPETITION: {
      label: t.admin.activities.catCompetitionLabel,
      color: "text-rose-600 dark:text-rose-400",
      badgeBg: "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/40",
    },
    OTHER: {
      label: t.admin.activities.catOtherLabel,
      color: "text-zinc-600 dark:text-zinc-400",
      badgeBg: "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800",
    },
  };
}

export const ACTIVITY_TYPE_OPTIONS = [
  { value: "ALL", label: "Semua Kategori Aktivitas" },
  { value: "ORGANIZATION", label: "Organisasi Mahasiswa (BEM/HIMA)" },
  { value: "CAMPUS_EVENT", label: "Kepanitiaan & Event Kampus" },
  { value: "ACADEMIC", label: "Akademik & Asisten Lab/Dosen" },
  { value: "VOLUNTEER", label: "Relawan & Pengabdian Masyarakat" },
  { value: "COMPETITION", label: "Kompetisi & Lomba Kampus" },
  { value: "OTHER", label: "Kegiatan Lainnya" },
];

export function getActivityTypeOptions(t: Translations) {
  return [
    { value: "ALL", label: t.admin.activities.tabAll },
    { value: "ORGANIZATION", label: t.admin.activities.catOrgLabel },
    { value: "CAMPUS_EVENT", label: t.admin.activities.catEventLabel },
    { value: "ACADEMIC", label: t.admin.activities.catAcademicLabel },
    { value: "VOLUNTEER", label: t.admin.activities.catVolunteerLabel },
    { value: "COMPETITION", label: t.admin.activities.catCompetitionLabel },
    { value: "OTHER", label: t.admin.activities.catOtherLabel },
  ];
}



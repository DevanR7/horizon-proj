export type PartnerType = "CLIENT" | "PARTNER" | "ORG" | "COLLABORATION";

export interface PartnerItem {
  id: number;
  name: string;
  type: PartnerType;
  industry: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  description: string | null;
  projectScope: string | null;
  order: number;
  isFeatured: boolean;
  startDate?: Date | string | null;
  endDate?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface PartnerFormData {
  id?: number;
  name: string;
  type: PartnerType;
  industry?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  description?: string | null;
  projectScope?: string | null;
  order?: number;
  isFeatured: boolean;
  startDate?: Date | string | null;
  endDate?: Date | string | null;
}

export interface RelatedProject {
  id: number;
  title: string;
  slug: string;
  category?: string | null;
  metricHighlight?: string | null;
  shortDesc?: string | null;
}

export type PartnerTypeFilter = "ALL" | PartnerType;
export type PartnerStatusFilter = "ALL" | "FEATURED" | "HIDDEN";
export type PartnerSortOption =
  | "ORDER_ASC"
  | "NAME_ASC"
  | "NAME_DESC"
  | "DATE_DESC"
  | "DATE_ASC";

export const PARTNER_TYPE_OPTIONS: { value: PartnerType; label: string; desc: string }[] = [
  {
    value: "CLIENT",
    label: "Klien Komersial",
    desc: "Perusahaan, brand, atau entitas bisnis yang membayar jasa rekayasa/pengembangan.",
  },
  {
    value: "PARTNER",
    label: "Mitra Strategis",
    desc: "Partner teknologi, vendor kolaborator, atau agensi pendamping proyek.",
  },
  {
    value: "ORG",
    label: "Institusi / Kampus",
    desc: "Perguruan tinggi, organisasi nirlaba, laboratorium, atau institusi riset.",
  },
  {
    value: "COLLABORATION",
    label: "Kolaborasi Kreatif",
    desc: "Inisiatif open-source, komunitas digital, atau project co-creation.",
  },
];

export const PARTNER_TYPE_LABELS: Record<PartnerType, string> = {
  CLIENT: "Klien Komersial",
  PARTNER: "Mitra Strategis",
  ORG: "Institusi / Kampus",
  COLLABORATION: "Kolaborasi Kreatif",
};

export const PARTNER_TYPE_BADGE_VARIANTS: Record<
  PartnerType,
  "emerald" | "purple" | "amber" | "burgundy"
> = {
  CLIENT: "emerald",
  PARTNER: "purple",
  ORG: "amber",
  COLLABORATION: "burgundy",
};

export const PARTNER_TYPE_BADGES: Record<

  PartnerType,
  { label: string; bg: string; text: string; border: string }
> = {
  CLIENT: {
    label: "Klien Komersial",
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-500/20",
  },
  PARTNER: {
    label: "Mitra Strategis",
    bg: "bg-sky-500/10 dark:bg-sky-500/15",
    text: "text-sky-700 dark:text-sky-300",
    border: "border-sky-500/20",
  },
  ORG: {
    label: "Institusi / Kampus",
    bg: "bg-[#C29B72]/15 dark:bg-[#C29B72]/20",
    text: "text-[#8f663c] dark:text-[#e9bf93]",
    border: "border-[#C29B72]/30",
  },
  COLLABORATION: {
    label: "Kolaborasi Kreatif",
    bg: "bg-purple-500/10 dark:bg-purple-500/15",
    text: "text-purple-700 dark:text-purple-300",
    border: "border-purple-500/20",
  },
};

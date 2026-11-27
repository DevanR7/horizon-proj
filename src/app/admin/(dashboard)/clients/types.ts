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
  "emerald" | "burgundy" | "amber" | "rose"
> = {
  CLIENT: "emerald",
  PARTNER: "burgundy",
  ORG: "amber",
  COLLABORATION: "rose",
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
    bg: "bg-rose-50/70 dark:bg-[#6b081e]/20",
    text: "text-[#800020] dark:text-[#ffb2b6]",
    border: "border-rose-200/80 dark:border-[#800020]/40",
  },
  ORG: {
    label: "Institusi / Kampus",
    bg: "bg-amber-500/10 dark:bg-amber-500/15",
    text: "text-amber-700 dark:text-amber-300",
    border: "border-amber-500/20",
  },
  COLLABORATION: {
    label: "Kolaborasi Kreatif",
    bg: "bg-rose-50/70 dark:bg-[#6b081e]/20",
    text: "text-[#800020] dark:text-[#ffb2b6]",
    border: "border-rose-200/80 dark:border-[#800020]/40",
  },
};

import type { PageHeaderItem } from "@/lib/page-headers-types";
import { formatSmartDateHuman } from "@/lib/date-utils";

export type CredentialType = "CERTIFICATION" | "COURSE" | "BOOTCAMP" | "WORKSHOP";
export type CertificateViewMode = "grid" | "list" | "table";

export interface PublicCertificationItem {
  id: number;
  type: CredentialType;
  name: string;
  issuer: string;
  issueDate: string; // ISO string
  expiryDate: string | null; // ISO string
  doesNotExpire: boolean;
  credentialId: string | null;
  credentialUrl: string | null;
  fileUrl: string | null;
  category: string | null;
  skills: string | null;
  description: string | null;
  order: number;
  isFeatured: boolean;
}

export interface ProfileDTO {
  name?: string | null;
  cvUrl?: string | null;
  email?: string | null;
}

export interface CertificatesPublicClientProps {
  certifications: PublicCertificationItem[];
  profile: ProfileDTO | null;
  header?: PageHeaderItem;
}

export function formatYear(dateStr: string): string {
  try {
    return new Date(dateStr).getFullYear().toString();
  } catch {
    return "2024";
  }
}

export function formatMonthYear(dateStr: string, isId: boolean): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const monthsId = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = isId ? monthsId[d.getMonth()] : monthsEn[d.getMonth()];
    return `${month} ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

export function formatValidityPeriod(
  issueDateStr: string,
  expiryDateStr: string | null,
  doesNotExpire: boolean,
  isId: boolean
): string {
  const issue = formatMonthYear(issueDateStr, isId);
  if (doesNotExpire || !expiryDateStr) {
    return `${issue} (${isId ? "Permanen" : "Permanent"})`;
  }
  const expiry = formatMonthYear(expiryDateStr, isId);
  return `${issue} — ${expiry}`;
}

export function isCertificationActive(
  expiryDateStr: string | null,
  doesNotExpire: boolean
): boolean {
  if (doesNotExpire || !expiryDateStr) return true;
  try {
    const expiry = new Date(expiryDateStr);
    return !isNaN(expiry.getTime()) && expiry >= new Date();
  } catch {
    return true;
  }
}

export function formatDateHuman(dateStr: string, isId: boolean): string {
  try {
    return formatSmartDateHuman(dateStr, isId ? "id" : "en");
  } catch {
    return dateStr;
  }
}

/**
 * Strips HTML tags and entities to return pure clean text for excerpts/card previews.
 */
export function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Checks whether a string contains HTML markup tags.
 */
export function isRichText(text?: string | null): boolean {
  if (!text) return false;
  return /<[a-z][\s\S]*>/i.test(text);
}

/**
 * Identifies file type from URL (supports query strings, tokens, and case insensitivity)
 */
export function getCertificationFileType(fileUrl?: string | null): "pdf" | "image" | "none" {
  if (!fileUrl) return "none";
  const clean = fileUrl.split("?")[0].split("#")[0].toLowerCase();
  if (clean.endsWith(".pdf") || fileUrl.toLowerCase().includes(".pdf")) {
    return "pdf";
  }
  if (
    clean.endsWith(".png") ||
    clean.endsWith(".jpg") ||
    clean.endsWith(".jpeg") ||
    clean.endsWith(".webp") ||
    clean.endsWith(".svg") ||
    clean.endsWith(".gif") ||
    fileUrl.startsWith("data:image/")
  ) {
    return "image";
  }
  return "pdf";
}

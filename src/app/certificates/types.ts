import type { PageHeaderItem } from "@/lib/page-headers-types";
import { formatSmartDateHuman } from "@/lib/date-utils";

export type CredentialType = "CERTIFICATION" | "COURSE" | "BOOTCAMP" | "WORKSHOP";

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
  return "pdf"; // fallback default for credential attachments
}

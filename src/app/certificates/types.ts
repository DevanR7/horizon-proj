import type { PageHeaderItem } from "@/lib/page-headers";

export interface PublicCertificationItem {
  id: number;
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
    const d = new Date(dateStr);
    return d.toLocaleDateString(isId ? "id-ID" : "en-US", {
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

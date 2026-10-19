export type CredentialType = "CERTIFICATION" | "COURSE" | "BOOTCAMP" | "WORKSHOP";

export interface CertificationItem {
  id: number;
  type: CredentialType;
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate: Date | null;
  doesNotExpire: boolean;
  credentialId: string | null;
  credentialUrl: string | null;
  fileUrl: string | null;
  category: string | null;
  skills: string | null;
  description: string | null;
  isFeatured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export type CertificationTypeFilter = "ALL" | CredentialType;
export type CertificationCategoryFilter = "ALL" | string;
export type CertificationStatusFilter = "ALL" | "ACTIVE" | "EXPIRED" | "HAS_FILE" | "VERIFIED";
export type CertificationSortOption = "ORDER_ASC" | "DATE_DESC" | "DATE_ASC" | "NAME_ASC" | "ISSUER_ASC";


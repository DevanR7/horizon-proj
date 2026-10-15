import React from "react";
import { UserCheck, FileText, ShieldCheck, Sliders } from "lucide-react";
import { TabItem } from "@/components/ui";

export interface ProfileData {
  id: number;
  name: string;
  title: string;
  bio: string;
  heroDesc: string | null;
  ethosQuote?: string | null;
  ethosQuoteId?: string | null;
  avatarUrl: string | null;
  cvUrl: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  githubUrl: string | null;
  githubUsername?: string | null;
  linkedinUrl: string | null;
  socialLinks?: string | null;
  availability?: string | null;
  socialProof?: string | null;
  pgpKey?: string | null;
  matrixHandle?: string | null;
  experienceHeading?: string | null;
  experienceHeadingId?: string | null;
  experienceDesc?: string | null;
  experienceDescId?: string | null;
}

export type ProfileTab = "IDENTITY" | "CONTACT_CV" | "SOCIAL_SECURITY" | "EXPERIENCE_HEADER";

export function getProfileTabs(dict?: {
  tabIdentity: string;
  tabContactCv: string;
  tabSocialSecurity: string;
  tabExperienceHeader: string;
}): TabItem<ProfileTab>[] {
  return [
    {
      id: "IDENTITY",
      label: dict?.tabIdentity ?? "Identitas & Bio",
      icon: React.createElement(UserCheck, { className: "w-4 h-4" }),
    },
    {
      id: "CONTACT_CV",
      label: dict?.tabContactCv ?? "CV & Kontak",
      icon: React.createElement(FileText, { className: "w-4 h-4" }),
    },
    {
      id: "SOCIAL_SECURITY",
      label: dict?.tabSocialSecurity ?? "Sosial & Enclave",
      icon: React.createElement(ShieldCheck, { className: "w-4 h-4" }),
    },
    {
      id: "EXPERIENCE_HEADER",
      label: dict?.tabExperienceHeader ?? "Header Linimasa",
      icon: React.createElement(Sliders, { className: "w-4 h-4" }),
    },
  ];
}

export const PROFILE_TABS: TabItem<ProfileTab>[] = getProfileTabs();


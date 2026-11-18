import React from "react";
import type { PageHeaderItem } from "@/lib/page-headers-types";
import type { SocialLinkItem } from "@/types/social";

export interface ContactSectionProps {
  name?: string | null;
  title?: string | null;
  avatarUrl?: string | null;
  email?: string | null;
  location?: string | null;
  githubUrl?: string | null;
  githubUsername?: string | null;
  linkedinUrl?: string | null;
  socialLinks?: SocialLinkItem[] | string | null;
  phone?: string | null;
  discordUserId?: string | null;
  availability?: string | null;
  pgpKey?: string | null;
  matrixHandle?: string | null;
  appEnvironment?: string | null;
  appNode?: string | null;
  appSla?: string | null;
  bio?: string | null;
  heroDesc?: string | null;
  header?: PageHeaderItem;
  dbFaqs?: any[];
}

export interface ContactTopicItem {
  id: string;
  label: string;
  description: string;
}

export interface ContactPolicyItem {
  step: string;
  title: string;
  desc: string;
  icon: "timer" | "video" | "lock" | "brief";
}

export interface ContactAccordionFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CollaborationNoteItem {
  step: string;
  title: string;
  desc: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  general?: string;
}

export interface ContactSystemAlert {
  isOpen: boolean;
  type: "error" | "warning" | "info";
  title: string;
  message: React.ReactNode;
}

export interface ContactProfileCardProps {
  email?: string | null;
  phone?: string | null;
  githubUrl?: string | null;
  githubUsername?: string | null;
  linkedinUrl?: string | null;
  discordUserId?: string | null;
  matrixHandle?: string | null;
  appEnvironment?: string | null;
  appNode?: string | null;
  activeSocialLinks: SocialLinkItem[];
  isId: boolean;
  availability?: string | null;
  appSla?: string | null;
  location?: string | null;
}

export interface ProfessionalChannelsProps {
  email?: string | null;
  phone?: string | null;
  githubUrl?: string | null;
  githubUsername?: string | null;
  linkedinUrl?: string | null;
  activeSocialLinks: SocialLinkItem[];
  isId: boolean;
}

export interface CommunityChannelsProps {
  discordUserId?: string | null;
  matrixHandle?: string | null;
  communityLinks: SocialLinkItem[];
  isId: boolean;
}

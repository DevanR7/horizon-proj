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
  pgpKey?: string | null;
  matrixHandle?: string | null;
  phone?: string | null;
  discordUserId?: string | null;
  availability?: string | null;
  header?: PageHeaderItem;
}

export interface CollaborationNoteItem {
  step: string;
  title: string;
  desc: string;
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Edit3,
  ExternalLink,
  FileDown,
  ArrowRight,
  Sliders,
  UserPlus,
  Radio,
  SlidersHorizontal,
} from "lucide-react";
import { Button, toast } from "@/components/ui";
import {
  AdminPageHeader,
  AdminEmptyState,
  PageHeaderCard,
  PageHeaderModal,
} from "@/components/admin";
import { PageHeaderItem } from "@/lib/page-headers";
import { useLanguage } from "@/context/LanguageContext";
import { ProfileStatsCards } from "./components/ProfileStatsCards";
import { ProfileHeroIdentityCard } from "./components/ProfileHeroIdentityCard";
import { ProfileSecurityEnclaveCard } from "./components/ProfileSecurityEnclaveCard";
import { ProfileResumeCvCard } from "./components/ProfileResumeCvCard";
import { ProfileContactCard } from "./components/ProfileContactCard";
import { ProfileSocialChannelsCard } from "./components/ProfileSocialChannelsCard";
import { parseSocialLinks, SocialLinkItem } from "@/types/social";

export interface ProfileData {
  id: number;
  name: string;
  title: string;
  bio: string;
  heroDesc: string | null;
  ethosQuote?: string | null;
  ethosQuoteId?: string | null;
  experienceHeading?: string | null;
  experienceHeadingId?: string | null;
  experienceDesc?: string | null;
  experienceDescId?: string | null;
  avatarUrl: string | null;
  cvUrl: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  githubUrl: string | null;
  githubUsername?: string | null;
  discordUserId?: string | null;
  wakatimeUser?: string | null;
  linkedinUrl: string | null;
  socialLinks?: string | null;
  availability?: string | null;
  socialProof?: string | null;
  pgpKey?: string | null;
  matrixHandle?: string | null;
  appVersion?: string | null;
  appEnvironment?: string | null;
  updatedAt?: Date | string | null;
}

export function ProfileOverviewClient({
  profile,
  initialContactHeader,
}: {
  profile: ProfileData | null;
  initialContactHeader: PageHeaderItem;
}) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [contactHeader, setContactHeader] = useState(initialContactHeader);
  const [headerModalOpen, setHeaderModalOpen] = useState(false);

  // If no profile exists in database, show friendly empty state
  if (!profile) {
    return (
      <div className="flex flex-col gap-6 font-sans pb-20">
        <AdminPageHeader
          category={pDict.category}
          badgeText={pDict.badgeText}
          title={pDict.pageTitle}
          subtitle={pDict.pageSubtitle}
        />

        <div className="p-12 rounded-2xl border border-dashed border-zinc-200 dark:border-[#27272a] bg-white dark:bg-[#18181b] shadow-xs">
          <AdminEmptyState
            icon={<UserPlus className="w-10 h-10 text-[#800020] dark:text-[#ffb2b6]" />}
            title={pDict.emptyTitle}
            description={pDict.emptyDesc}
            action={
              <Link href="/admin/profile/edit">
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<UserPlus className="w-4 h-4" />}
                >
                  {pDict.btnCreateFirst}
                </Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  // Parsing data
  const titles = profile.title
    ? profile.title
        .split("//")
        .map((t) => t.trim())
        .filter(Boolean)
    : ["Full-Stack Web Developer"];

  const socialLinks: SocialLinkItem[] = parseSocialLinks(profile.socialLinks);
  const activeSocialCount = socialLinks.filter((s) => s.isEnabled).length;

  const handleCopy = (text: string, label: string, keyId: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(keyId);
    toast.success(pDict.toastCopied.replace("{label}", label));
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="flex flex-col gap-7 font-sans pb-24">
      {/* 1. Header with Global Actions */}
      <AdminPageHeader
        category={pDict.category}
        badgeText={pDict.badgeText}
        title={pDict.pageTitle}
        subtitle={pDict.pageSubtitle}
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            {profile.cvUrl && (
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="shrink-0"
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="whitespace-nowrap"
                  leftIcon={<FileDown className="w-4 h-4 text-emerald-500" />}
                >
                  {pDict.btnDownloadCv}
                </Button>
              </a>
            )}

            <Link href="/about" target="_blank" className="shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="whitespace-nowrap"
                leftIcon={<ExternalLink className="w-4 h-4 text-zinc-500" />}
              >
                {pDict.btnViewPublic}
              </Button>
            </Link>

            <Link href="/admin/profile/edit" className="shrink-0">
              <Button
                variant="primary"
                size="sm"
                className="whitespace-nowrap shadow-sm"
                leftIcon={<Edit3 className="w-4 h-4" />}
              >
                {pDict.btnEditProfile}
              </Button>
            </Link>
          </div>
        }
      />

      {/* 2. Top Summary KPI Stats Cards */}
      <ProfileStatsCards
        name={profile.name}
        titlesCount={titles.length}
        hasAvatar={Boolean(profile.avatarUrl)}
        hasCv={Boolean(profile.cvUrl)}
        email={profile.email}
        phone={profile.phone}
        availability={profile.availability}
        location={profile.location}
      />

      {/* 3. Availability & Status Banner */}
      <div className="p-5 rounded-2xl bg-zinc-50/80 dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative flex h-3.5 w-3.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500" />
          </div>
          <div className="flex flex-col min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-zinc-900 dark:text-white font-geist">
                {profile.availability || "Available for advisory & full-stack development"}
              </span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
                {pDict.onlineActive}
              </span>
            </div>
            {profile.socialProof && (
              <span className="text-xs text-zinc-500 dark:text-[#a1a1aa] truncate font-sans">
                {profile.socialProof}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link href="/admin/profile/edit?tab=SOCIAL_SECURITY" className="shrink-0">
            <Button
              variant="outline"
              size="xs"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              {pDict.btnChangeStatus}
            </Button>
          </Link>
        </div>
      </div>

      {/* 4. Connected Public Headers Management Section */}
      <div className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              {pDict.sectionHeadersTitle}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
              {pDict.sectionHeadersDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Contact Page Header */}
          <PageHeaderCard
            pageKey="contact"
            header={contactHeader}
            onEdit={() => setHeaderModalOpen(true)}
            publicPath="/contact"
          />

          {/* Experience Header & Sub Header Card */}
          <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] p-5 shadow-xs flex flex-col justify-between gap-4 font-sans">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 border border-[#800020]/20">
                <Sliders className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white font-geist">
                    {pDict.headerExperienceTitle}
                  </span>
                  {profile.experienceDesc || profile.experienceHeading ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                      {pDict.badgeCustomActive}
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-white/5">
                      {pDict.badgeSystemDefault}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 font-sans line-clamp-2 leading-relaxed">
                  &ldquo;{profile.experienceDesc || "A chronological timeline of hands-on software development, systems architecture, and academic milestones."}&rdquo;
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-[#27272a]/70">
              <span className="text-[11px] text-zinc-400">{pDict.timelineCareer}</span>
              <Link href="/admin/profile/edit?tab=EXPERIENCE_HEADER">
                <Button variant="outline" size="xs" leftIcon={<Sliders className="w-3.5 h-3.5" />}>
                  {pDict.btnEditSubHeader}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Main Two-Column Overview Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Column: Identitas, Biografi & Keamanan (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <ProfileHeroIdentityCard profile={profile} titles={titles} />
          <ProfileSecurityEnclaveCard
            pgpKey={profile.pgpKey}
            matrixHandle={profile.matrixHandle}
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />
        </div>

        {/* Right Column: CV, Kontak, & Tautan Sosial (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <ProfileResumeCvCard cvUrl={profile.cvUrl} />
          <ProfileContactCard
            email={profile.email}
            phone={profile.phone}
            location={profile.location}
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />
          <ProfileSocialChannelsCard
            socialLinks={socialLinks}
            activeSocialCount={activeSocialCount}
          />
        </div>
      </div>

      {/* Contact Page Header Customization Modal */}
      <PageHeaderModal
        isOpen={headerModalOpen}
        onClose={() => setHeaderModalOpen(false)}
        pageKey="contact"
        pageTitle="Halaman Kontak & Kolaborasi (/contact)"
        initialHeader={contactHeader}
        onSuccess={(updated) => setContactHeader(updated)}
        hasBadge={true}
      />
    </div>
  );
}
export default ProfileOverviewClient;

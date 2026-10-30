"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Edit3,
  ExternalLink,
  Sliders,
  UserPlus,
  FileText,
  Share2,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import { Button, Badge, toast } from "@/components/ui";
import {
  AdminPageHeader,
  AdminEmptyState,
  PageHeaderCard,
} from "@/components/admin";
import dynamic from "next/dynamic";

const PageHeaderModal = dynamic(
  () => import("@/components/admin/PageHeaderModal").then((m) => m.PageHeaderModal),
  { ssr: false }
);
import { PageHeaderItem } from "@/lib/page-headers-types";
import { useLanguage } from "@/context/LanguageContext";
import { ProfileHeroIdentityCard } from "./components/ProfileHeroIdentityCard";
import { ProfileSecurityEnclaveCard } from "./components/ProfileSecurityEnclaveCard";
import { ProfileContactCard } from "./components/ProfileContactCard";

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
  appVersion?: string | null;
  appEnvironment?: string | null;
  updatedAt?: Date | string | null;
}

export function ProfileOverviewClient({
  profile,
  initialAboutHeader,
  adminEmail,
}: {
  profile: ProfileData | null;
  initialAboutHeader: PageHeaderItem;
  adminEmail?: string | null;
}) {
  const { t, language } = useLanguage();
  const isEn = language === "en";
  const pDict = t.admin.profile;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [aboutHeader, setAboutHeader] = useState(initialAboutHeader);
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

  // Parse titles
  const titles = profile.title
    ? profile.title
        .split("//")
        .map((t) => t.trim())
        .filter(Boolean)
    : ["Full-Stack Web Developer"];

  const handleCopy = (text: string, label: string, keyId: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(keyId);
    toast.success(pDict.toastCopied.replace("{label}", label));
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="flex flex-col gap-6 font-sans pb-24">
      {/* 1. Header with Global Actions */}
      <AdminPageHeader
        category={pDict.category}
        badgeText={pDict.badgeText}
        title={pDict.pageTitle}
        subtitle={pDict.pageSubtitle}
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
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

            <Link href="/about" target="_blank" className="shrink-0">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<ExternalLink className="w-4 h-4" />}
              >
                {pDict.btnViewPublic}
              </Button>
            </Link>
          </div>
        }
      />

      {/* 2. Connected Public Headers Section */}
      <div className="flex flex-col gap-3.5">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            {pDict.sectionHeadersTitle}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
            {pDict.sectionHeadersDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* About / Personal Profile Page Header */}
          <PageHeaderCard
            pageKey="about"
            header={aboutHeader}
            onEdit={() => setHeaderModalOpen(true)}
            publicPath="/about"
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
                    <Badge variant="emerald" size="sm">
                      {pDict.badgeCustomActive}
                    </Badge>
                  ) : (
                    <Badge variant="zinc" size="sm">
                      {pDict.badgeSystemDefault}
                    </Badge>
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

      {/* 3. Main Two-Column Clean Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Identitas & Keamanan Akun (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <ProfileHeroIdentityCard profile={profile} titles={titles} />
          <ProfileSecurityEnclaveCard adminEmail={adminEmail || profile.email} />
        </div>

        {/* Right Column: Kontak & Modul Terkait (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Kontak Publik */}
          <ProfileContactCard
            email={profile.email}
            phone={profile.phone}
            location={profile.location}
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />

          {/* Quick Hub: Modul Terpisah */}
          <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] p-5 shadow-xs font-sans space-y-3.5">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-100 dark:border-[#27272a]">
              <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white uppercase tracking-wider">
                {isEn ? "Related Independent Modules" : "Modul Terkait"}
              </span>
            </div>

            {/* Menu CV / Resumes */}
            <Link
              href="/admin/resumes"
              className="group p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/40 transition-all flex items-center justify-between gap-3 block"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors block truncate">
                    {isEn ? "CV & Resumes Management" : "Berkas CV / Resume"}
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block truncate">
                    {isEn ? "Multi-version PDF upload (Max 5MB)" : "Multi-versi berkas PDF (Maks 5MB)"}
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>

            {/* Menu Social & Telemetri */}
            <Link
              href="/admin/social"
              className="group p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/40 transition-all flex items-center justify-between gap-3 block"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Share2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors block truncate">
                    {isEn ? "Social & Integrations" : "Sosial & Telemetri"}
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block truncate">
                    {isEn ? "GitHub, Discord, & Social channels" : "GitHub, Discord, & Tautan Jejaring"}
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          </div>
        </div>
      </div>

      {/* About Page Header Customization Modal (Lazy-Loaded) */}
      {headerModalOpen && (
        <PageHeaderModal
          isOpen={headerModalOpen}
          onClose={() => setHeaderModalOpen(false)}
          pageKey="about"
          pageTitle={isEn ? "About & Personal Profile (/about)" : "Tentang & Profil Pribadi (/about)"}
          initialHeader={aboutHeader}
          onSuccess={(updated) => setAboutHeader(updated)}
          hasBadge={true}
        />
      )}
    </div>
  );
}

export default ProfileOverviewClient;

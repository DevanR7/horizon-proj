"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  User,
  Edit3,
  Briefcase,
  Quote,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { Button, RichTextContent } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

export interface ProfileHeroIdentityData {
  name: string;
  email: string | null;
  avatarUrl: string | null;
  heroDesc: string | null;
  ethosQuote?: string | null;
  ethosQuoteId?: string | null;
  bio: string;
}

interface ProfileHeroIdentityCardProps {
  profile: ProfileHeroIdentityData | null;
  titles: (string | { title: string; isHeadline?: boolean })[];
}

export function ProfileHeroIdentityCard({
  profile,
  titles,
}: ProfileHeroIdentityCardProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  const displayTitles = (titles || [])
    .map((t) => (typeof t === "string" ? t : t?.title || ""))
    .filter(
      (t) =>
        t &&
        t.trim().length > 0 &&
        !t.toLowerCase().includes("[object object]")
    );

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] overflow-hidden shadow-xs font-sans">
      {/* Card Header with Quick Action */}
      <div className="p-4 sm:p-5 border-b border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121216]/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <h3 className="text-xs sm:text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {pDict.cardIdentityTitle}
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] truncate">
              {pDict.cardIdentityDesc}
            </p>
          </div>
        </div>

        <Link href="/admin/profile/edit?tab=IDENTITY" className="shrink-0">
          <Button
            variant="outline"
            size="xs"
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            title={pDict.btnEditIdentity}
          >
            {pDict.btnEditIdentity}
          </Button>
        </Link>
      </div>

      {/* Profile Hero Body */}
      <div className="p-6 sm:p-7 flex flex-col gap-6">
        {/* Avatar + Main Details */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
          <div className="relative group shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-sky-500/10 via-slate-100 to-slate-200 dark:from-sky-500/20 dark:via-slate-900 dark:to-slate-950 border-2 border-slate-300 dark:border-slate-800 overflow-hidden flex items-center justify-center shadow-md">
              {profile?.avatarUrl ? (
                <Image
                  src={profile.avatarUrl}
                  alt={profile.name || "Avatar"}
                  width={112}
                  height={112}
                  className="w-full h-full object-contain"
                  unoptimized
                />
              ) : (
                <User className="w-12 h-12 text-zinc-400" />
              )}
            </div>
          </div>

          <div className="flex flex-col items-center sm:items-start text-center sm:text-left flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
              <h2 className="text-xl sm:text-2xl font-bold font-geist text-zinc-900 dark:text-white tracking-tight">
                {profile?.name || pDict.notFilled}
              </h2>
            </div>

            {/* Titles / Rotating headlines */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-0.5">
              {displayTitles.map((t, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium font-sans bg-zinc-100 dark:bg-[#27272a] text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-[#383432]"
                >
                  <Briefcase className="w-3 h-3 text-[#800020] dark:text-[#ffb2b6]" />
                  <span>{t}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Hero Elevator Pitch */}
        {profile?.heroDesc && (
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] space-y-1">
            <span className="text-[10px] uppercase font-geist font-bold tracking-wider text-zinc-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
              {pDict.elevatorPitchTitle}
            </span>
            <RichTextContent
              content={profile.heroDesc}
              className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans"
            />
          </div>
        )}

        {/* Architectural Ethos Quote */}
        {(profile?.ethosQuote || profile?.ethosQuoteId) && (
          <div className="p-5 rounded-2xl bg-[#800020]/5 dark:bg-[#ffb2b6]/5 border border-[#800020]/15 dark:border-[#ffb2b6]/15 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Quote className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
                <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white uppercase tracking-wider">
                  {pDict.ethosTitle}
                </span>
              </div>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6]">
                {pDict.ethosBadge}
              </span>
            </div>

            {profile?.ethosQuote && (
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono text-zinc-400">{pDict.ethosEnDefault}</span>
                <RichTextContent
                  content={profile.ethosQuote}
                  parseMarkdownAccents={true}
                  lang="en"
                  className="text-xs italic text-zinc-800 dark:text-zinc-200 leading-relaxed"
                />
              </div>
            )}

            {profile?.ethosQuoteId && (
              <div className="space-y-0.5 pt-2 border-t border-zinc-200/60 dark:border-[#27272a]/60">
                <span className="text-[10px] font-mono text-zinc-400">{pDict.ethosIdOptional}</span>
                <RichTextContent
                  content={profile.ethosQuoteId}
                  parseMarkdownAccents={true}
                  lang="id"
                  className="text-xs italic text-zinc-700 dark:text-zinc-300 leading-relaxed"
                />
              </div>
            )}
          </div>
        )}

        {/* Full Biography Narrative */}
        <div className="space-y-2">
          <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white uppercase tracking-wider block">
            {pDict.bioNarrativeTitle}
          </span>
          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200/90 dark:border-[#27272a] text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed font-sans">
            <RichTextContent
              content={profile?.bio}
              fallback={pDict.bioEmptyFallback}
              hyphenatePlain={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

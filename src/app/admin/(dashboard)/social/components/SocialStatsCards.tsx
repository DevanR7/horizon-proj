"use client";

import React from "react";
import { Share2, Radio, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import { GithubIcon } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { SocialLinkItem } from "@/types/social";

interface SocialStatsCardsProps {
  socialLinks: SocialLinkItem[];
  githubUsername?: string | null;
  discordUserId?: string | null;
  matrixHandle?: string | null;
  pgpKey?: string | null;
}

export function SocialStatsCards({
  socialLinks,
  githubUsername,
  discordUserId,
  matrixHandle,
  pgpKey,
}: SocialStatsCardsProps) {
  const { t } = useLanguage();
  const sDict = t.admin.social;

  const totalLinks = socialLinks.length;
  const activeLinks = socialLinks.filter((l) => l.isEnabled).length;
  const activeRate = totalLinks > 0 ? Math.round((activeLinks / totalLinks) * 100) : 0;

  const isGithubConnected = Boolean(githubUsername && githubUsername.trim());
  const isDiscordConnected = Boolean(discordUserId && discordUserId.trim());
  const hasSecurityEnclave = Boolean(matrixHandle || pgpKey);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total & Active Social Links */}
      <div className="p-4.5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="w-9 h-9 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center border border-[#800020]/20">
            <Share2 className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold">
            {activeRate}% {sDict.kpiActive}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] font-medium block">
            {sDict.kpiActiveChannels}
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-2xl font-bold font-geist text-zinc-900 dark:text-white">
              {activeLinks}
            </span>
            <span className="text-xs text-zinc-400">
              / {totalLinks} {sDict.kpiTotalLinks.toLowerCase()}
            </span>
          </div>
        </div>
      </div>

      {/* 2. GitHub Telemetry Integration */}
      <div className="p-4.5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="w-9 h-9 rounded-xl bg-zinc-900/10 dark:bg-white/10 text-zinc-900 dark:text-white flex items-center justify-center border border-zinc-300 dark:border-white/15">
            <GithubIcon className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
              isGithubConnected
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
            }`}
          >
            {isGithubConnected ? sDict.kpiConnected : sDict.kpiNotSet}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] font-medium block">
            {sDict.kpiGithubStatus}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {isGithubConnected ? `@${githubUsername}` : sDict.kpiNotSet}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Discord Lanyard Presence */}
      <div className="p-4.5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <Radio className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
              isDiscordConnected
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {isDiscordConnected ? "Lanyard Live" : sDict.kpiNotSet}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] font-medium block">
            {sDict.kpiDiscordStatus}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-sm font-bold font-mono text-zinc-900 dark:text-white truncate">
              {isDiscordConnected ? `ID: ${discordUserId}` : "Snowflake ID Not Set"}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Security Enclave (Matrix & PGP) */}
      <div className="p-4.5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
              hasSecurityEnclave
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
            }`}
          >
            {hasSecurityEnclave ? "Enclave Ready" : sDict.kpiNotSet}
          </span>
        </div>
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] font-medium block">
            {sDict.kpiSecurityEnclave}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
              {matrixHandle ? matrixHandle : pgpKey ? "PGP Key Fingerprint" : "Standard Channel"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

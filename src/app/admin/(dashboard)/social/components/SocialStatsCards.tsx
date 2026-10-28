"use client";

import React from "react";
import { Share2, Radio, CheckCircle2 } from "lucide-react";
import { Badge, GithubIcon } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { SocialLinkItem } from "@/types/social";

interface SocialStatsCardsProps {
  socialLinks: SocialLinkItem[];
  githubUsername?: string | null;
  discordUserId?: string | null;
}

export function SocialStatsCards({
  socialLinks,
  githubUsername,
  discordUserId,
}: SocialStatsCardsProps) {
  const { t } = useLanguage();
  const sDict = t.admin.social;

  const totalLinks = socialLinks.length;
  const activeLinks = socialLinks.filter((l) => l.isEnabled).length;
  const activeRate = totalLinks > 0 ? Math.round((activeLinks / totalLinks) * 100) : 0;

  const isGithubConnected = Boolean(githubUsername && githubUsername.trim());
  const isDiscordConnected = Boolean(discordUserId && discordUserId.trim());

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans">
      {/* 1. Total & Active Social Links */}
      <div className="p-4.5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="w-9 h-9 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center border border-[#800020]/20">
            <Share2 className="w-4 h-4" />
          </div>
          <Badge variant="emerald" size="sm">
            {activeRate}% {sDict.kpiActive}
          </Badge>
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
              / {totalLinks} {sDict.kpiTotalLinks?.toLowerCase() || "links"}
            </span>
          </div>
        </div>
      </div>

      {/* 2. GitHub Live Sync Status */}
      <div className="p-4.5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 flex items-center justify-center border border-zinc-200 dark:border-zinc-700">
            <GithubIcon className="w-4 h-4" />
          </div>
          <Badge
            variant={isGithubConnected ? "emerald" : "zinc"}
            size="sm"
          >
            {isGithubConnected ? sDict.kpiConnected : sDict.kpiNotSet}
          </Badge>
        </div>
        <div>
          <span className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] font-medium block">
            {sDict.kpiGithubStatus}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-sm font-bold font-mono text-zinc-900 dark:text-white truncate">
              {isGithubConnected ? `@${githubUsername}` : sDict.kpiNotSet}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Discord Lanyard Presence */}
      <div className="p-4.5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
            <Radio className="w-4 h-4" />
          </div>
          <Badge
            variant={isDiscordConnected ? "emerald" : "zinc"}
            size="sm"
          >
            {isDiscordConnected ? sDict.kpiConnected : sDict.kpiNotSet}
          </Badge>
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
    </div>
  );
}

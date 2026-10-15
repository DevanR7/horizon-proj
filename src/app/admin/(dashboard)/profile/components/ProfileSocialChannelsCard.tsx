"use client";

import React from "react";
import Link from "next/link";
import { Share2, Edit3, ExternalLink } from "lucide-react";
import { Button, SocialIcon } from "@/components/ui";
import { SocialLinkItem } from "@/types/social";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileSocialChannelsCardProps {
  socialLinks: SocialLinkItem[];
  activeSocialCount: number;
}

export function ProfileSocialChannelsCard({
  socialLinks,
  activeSocialCount,
}: ProfileSocialChannelsCardProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] overflow-hidden shadow-xs font-sans">
      <div className="p-4 sm:p-4.5 border-b border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121216]/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <Share2 className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xs sm:text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {pDict.cardSocialTitle} ({activeSocialCount} {pDict.badgeSocialActive})
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] truncate">
              {pDict.cardSocialDesc}
            </p>
          </div>
        </div>

        <Link href="/admin/social" className="shrink-0">
          <Button
            variant="outline"
            size="xs"
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            title={pDict.cardSocialTitle}
          >
            {pDict.btnEditSocial}
          </Button>
        </Link>
      </div>

      <div className="p-5 flex flex-col gap-2.5">
        {socialLinks.length === 0 ? (
          <p className="text-xs text-zinc-400 text-center py-4">
            {pDict.noSocialLinks}
          </p>
        ) : (
          socialLinks.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-3 hover:border-[#800020]/30 transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#27272a] flex items-center justify-center text-zinc-700 dark:text-zinc-200 shrink-0">
                  <SocialIcon platform={item.platform} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                    {item.label}
                  </span>
                  <span className="text-[10px] text-zinc-400 block truncate">
                    {item.username || item.url}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-medium ${
                    item.isEnabled
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                      : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"
                  }`}
                >
                  {item.isEnabled ? pDict.badgeSocialActive : pDict.badgeSocialHidden}
                </span>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 rounded-md hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                    title={pDict.openLink}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

"use client";

import { Check, Copy, ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { SocialIcon } from "@/components/ui/SocialIcon";
import type { SocialLinkItem } from "@/types/social";

interface ContactProfileCardProps {
  profileName?: string | null;
  profileTitle?: string | null;
  avatarUrl?: string | null;
  email?: string | null;
  location?: string | null;
  discordUserId?: string | null;
  availability?: string | null;
  activeSocialLinks: SocialLinkItem[];
  currentTime: string;
  copiedEmail: boolean;
  copiedDiscord: boolean;
  onCopyEmail: () => void;
  onCopyDiscord: () => void;
}

export function ContactProfileCard({
  profileName = "Devan Ramiro Putra, Tjen",
  profileTitle = "Full-Stack Web Developer & Systems Architect",
  avatarUrl = "/uploads/avatars/avatars-1790406516824-ut8t5s.png",
  email,
  location,
  discordUserId,
  availability,
  activeSocialLinks,
  currentTime,
  copiedEmail,
  copiedDiscord,
  onCopyEmail,
  onCopyDiscord,
}: ContactProfileCardProps) {
  const { t } = useLanguage();

  return (
    <ScrollReveal
      direction="up"
      distance={20}
      delay={80}
      className="lg:col-span-5 flex flex-col gap-8"
    >
      {/* Identity & Status */}
      <div className="space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-stone-100 dark:bg-[#1C1917] border border-stone-200 dark:border-[#2E2A27] shrink-0 shadow-xs">
            <img
              src={avatarUrl || "/uploads/avatars/avatars-1790406516824-ut8t5s.png"}
              alt={profileName || "Avatar"}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-geist text-base font-bold text-[#1e1b19] dark:text-[#F5F2EB] truncate">
                {profileName}
              </h2>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-light truncate">
              {profileTitle}
            </p>
          </div>
        </div>

        {/* Live Availability Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/[0.08] dark:bg-emerald-500/[0.12] border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>{availability || t.contactPage.availabilityStatus}</span>
        </div>
      </div>

      {/* Direct Email Channel Card */}
      {email && (
        <div className="p-5 rounded-2xl bg-stone-50/80 dark:bg-[#1C1917]/75 border border-stone-200/80 dark:border-[#2E2A27] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400 font-medium">
              <Trans>{t.contactPage.primaryEmail}</Trans>
            </span>
            <span className="text-[11px] text-stone-400 font-mono">
              {currentTime ? `${currentTime} WIB (UTC+7)` : "Jakarta"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <a
              href={`mailto:${email}`}
              className="font-mono text-sm sm:text-base font-semibold text-[#1e1b19] dark:text-[#F5F2EB] hover:text-[#8f663c] dark:hover:text-[#e9bf93] transition-colors truncate"
            >
              {email}
            </a>

            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#292524] text-stone-700 dark:text-stone-300 hover:text-[#8f663c] dark:hover:text-[#e9bf93] border border-stone-200 dark:border-[#2E2A27] text-xs font-medium transition-all shrink-0 cursor-pointer shadow-2xs"
              aria-label="Copy email"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500 font-medium text-[11px]">
                    <Trans>{t.contactPage.copied}</Trans>
                  </span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="text-[11px]"><Trans>{t.contactPage.copyEmail}</Trans></span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-stone-500 dark:text-stone-400 font-light pt-1 border-t border-stone-200/60 dark:border-[#2E2A27]">
            <Trans>{t.contactPage.sla}</Trans>
          </p>
        </div>
      )}

      {/* Key Facts / Metadata Rows */}
      <div className="space-y-3 text-xs">
        {location && (
          <div className="flex items-center justify-between py-2 border-b border-stone-200/60 dark:border-[#2E2A27]">
            <span className="text-zinc-500 dark:text-zinc-400"><Trans>{t.contactPage.hq}</Trans></span>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {location} · Remote Worldwide
            </span>
          </div>
        )}

        {discordUserId && (
          <div className="flex items-center justify-between py-2 border-b border-stone-200/60 dark:border-[#2E2A27]">
            <span className="text-zinc-500 dark:text-zinc-400">Discord</span>
            <button
              type="button"
              onClick={onCopyDiscord}
              className="font-mono text-[#1e1b19] dark:text-[#F5F2EB] hover:text-[#8f663c] dark:hover:text-[#e9bf93] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{discordUserId}</span>
              {copiedDiscord ? (
                <Check className="w-3 h-3 text-emerald-500" />
              ) : (
                <Copy className="w-3 h-3 text-stone-400" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Social Links Row */}
      {activeSocialLinks.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block font-medium">
            <Trans>{t.contactPage.socialMatrix}</Trans>
          </span>
          <div className="flex flex-wrap gap-2.5">
            {activeSocialLinks.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-50 dark:bg-[#141211] border border-stone-200/70 dark:border-[#2E2A27] text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#8f663c] dark:hover:text-[#e9bf93] hover:border-[#C29B72]/40 transition-all group"
              >
                <SocialIcon
                  platform={item.icon || item.platform}
                  className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity"
                />
                <span>{item.label}</span>
                <ArrowUpRight className="w-3 h-3 text-zinc-400 group-hover:text-[#C29B72] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            ))}
          </div>
        </div>
      )}
    </ScrollReveal>
  );
}

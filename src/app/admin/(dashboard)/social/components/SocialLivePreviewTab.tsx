"use client";

import React from "react";
import { ExternalLink, Radio, Code2, Share2, Layers } from "lucide-react";
import { SocialIcon, Button, Badge, GithubIcon, Tooltip } from "@/components/ui";
import { SocialLinkItem } from "@/types/social";
import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";

interface SocialLivePreviewTabProps {
  socialLinks: SocialLinkItem[];
  githubUsername: string;
  discordUserId: string;
}

export function SocialLivePreviewTab({
  socialLinks,
  githubUsername,
  discordUserId,
}: SocialLivePreviewTabProps) {
  const { t } = useLanguage();
  const sDict = t.admin.social;

  const activeLinks = socialLinks.filter((item) => item.isEnabled);

  return (
    <div className="flex flex-col gap-8 font-sans">
      {/* 1. Footer Social Ribbon Preview */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-[#27272a]/70">
          <div>
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              {sDict.previewFooterTitle}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
              {sDict.previewDesc}
            </p>
          </div>

          <Link href="/" target="_blank">
            <Button variant="outline" size="xs" leftIcon={<ExternalLink className="w-3.5 h-3.5" />}>
              {sDict.viewHome}
            </Button>
          </Link>
        </div>

        {/* Mock Footer Container */}
        <div className="p-5 sm:p-6 rounded-xl bg-zinc-950 text-white border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-geist font-bold tracking-wider text-zinc-300">
              CONNECT & COLLABORATE
            </span>
            <Badge variant="zinc" size="sm" className="font-mono">
              {activeLinks.length} Active Channels
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2 justify-center">
            {activeLinks.length === 0 ? (
              <span className="text-xs text-zinc-500 italic">
                Tidak ada kanal sosial yang aktif.
              </span>
            ) : (
              activeLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-[#800020]/50 text-xs font-medium text-zinc-200 transition-all shadow-xs"
                >
                  <SocialIcon platform={item.platform} className="w-3.5 h-3.5 text-[#ffb2b6]" />
                  <span>{item.label}</span>
                </a>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 2. Contact Page Social Matrix Preview */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-[#27272a]/70">
          <div>
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              {sDict.previewContactTitle}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
              Tampilan grid kartu pada halaman kontak & kolaborasi resmi.
            </p>
          </div>

          <Link href="/contact" target="_blank">
            <Button variant="outline" size="xs" leftIcon={<ExternalLink className="w-3.5 h-3.5" />}>
              {sDict.viewPublicContact}
            </Button>
          </Link>
        </div>

        {/* Mock Contact Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
          {activeLinks.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-zinc-50 dark:bg-[#111114] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-white dark:bg-[#1a1a1e] border border-zinc-200 dark:border-[#2c2c30] flex items-center justify-center text-zinc-700 dark:text-zinc-200 shrink-0">
                  <SocialIcon platform={item.platform} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white block truncate font-geist">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block truncate font-mono">
                    {item.username || item.url}
                  </span>
                </div>
              </div>
              <Tooltip content={sDict.btnTestLink}>
                <a
                  href={item.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </Tooltip>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Homepage Live Telemetry Widget Preview */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-[#27272a]/70">
          <div>
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#5865f2]" />
              {sDict.previewTelemetryTitle}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
              Komponen interaktif kalender kontribusi GitHub & Discord Rich Presence.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* GitHub Heatmap Preview Card */}
          <div className="p-4.5 rounded-xl bg-zinc-900 text-white border border-zinc-800 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GithubIcon className="w-4 h-4 text-white" />
                <span className="text-xs font-bold font-geist">
                  GitHub Contribution Activity
                </span>
              </div>
              <Badge variant="emerald" pulseDot size="sm">
                Connected: @{githubUsername || "DevanR7"}
              </Badge>
            </div>

            {/* Mock heatmap visual */}
            <div className="h-20 w-full rounded-lg bg-zinc-950 p-2 border border-zinc-800/80 flex items-center justify-center">
              <div className="flex gap-1 overflow-hidden opacity-60">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    {Array.from({ length: 4 }).map((_, j) => {
                      const level = (i * 3 + j) % 5;
                      const colors = [
                        "bg-zinc-800",
                        "bg-emerald-900",
                        "bg-emerald-700",
                        "bg-emerald-500",
                        "bg-emerald-400",
                      ];
                      return (
                        <div
                          key={j}
                          className={`w-2.5 h-2.5 rounded-xs ${colors[level]}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 font-mono">
              <span>GraphQL Synced</span>
              <span>365-Day Rolling Calendar</span>
            </div>
          </div>

          {/* Discord Lanyard Presence Preview Card */}
          <div className="p-4.5 rounded-xl bg-zinc-900 text-white border border-zinc-800 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#5865f2]" />
                <span className="text-xs font-bold font-geist">
                  Lanyard Rich Presence
                </span>
              </div>
              <Badge variant="purple" pulseDot={Boolean(discordUserId)} size="sm">
                Snowflake: {discordUserId ? `${discordUserId.slice(0, 6)}...` : "Not Set"}
              </Badge>
            </div>

            <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-[#5865f2] flex items-center justify-center font-bold text-white text-sm">
                  D
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-zinc-950" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-xs font-bold text-white block truncate font-geist">
                  Devan (Online)
                </span>
                <span className="text-[11px] text-zinc-400 flex items-center gap-1.5 truncate">
                  <Code2 className="w-3 h-3 text-emerald-400" />
                  Visual Studio Code - Editing SocialClient.tsx
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 font-mono">
              <span>Lanyard WebSocket</span>
              <span>Sub-second Polling</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

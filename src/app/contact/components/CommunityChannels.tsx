"use client";

import React, { useState } from "react";
import { Copy, Check, ArrowUpRight } from "lucide-react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { GsapReveal } from "@/components/ui/GsapReveal";
import type { CommunityChannelsProps } from "../types";

export function CommunityChannels({
  discordUserId,
  matrixHandle,
  communityLinks,
  isId,
}: CommunityChannelsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(key);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const hasCommunityChannels = Boolean(
    discordUserId || matrixHandle || communityLinks.length > 0
  );

  if (!hasCommunityChannels) {
    return null;
  }

  return (
    <GsapReveal delay={0.14} yOffset={14} duration={0.55}>
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm sm:text-base font-bold font-geist tracking-tight text-slate-900 dark:text-white">
            {isId ? "Jejaring & Komunitas" : "Community & Network"}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
            {isId
              ? "Kanal diskusi teknis terbuka, komunitas, dan pembaruan publik."
              : "Open tech discussions, community threads, and public updates."}
          </p>
        </div>

        <div className="border-y border-slate-900/12 dark:border-white/12 divide-y divide-slate-900/10 dark:divide-white/10">
          {discordUserId && (
            <div className="py-3 flex items-center justify-between gap-3 min-h-[52px]">
              <div className="flex items-center gap-3 min-w-0">
                <SocialIcon platform="discord" className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Discord
                  </span>
                  <span className="font-geist text-xs sm:text-sm text-slate-900 dark:text-white truncate font-medium">
                    {discordUserId}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("discord", discordUserId)}
                aria-label={isId ? "Salin Discord User ID" : "Copy Discord User ID"}
                className="min-h-[44px] px-3 rounded-lg hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.06] text-xs font-geist font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                {copiedId === "discord" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    <span className="text-emerald-700 dark:text-emerald-300">
                      {isId ? "Tersalin" : "Copied"}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isId ? "Salin" : "Copy"}</span>
                  </>
                )}
              </button>
            </div>
          )}

          {matrixHandle && (
            <div className="py-3 flex items-center justify-between gap-3 min-h-[52px]">
              <a
                href={`https://matrix.to/#/${encodeURIComponent(matrixHandle.startsWith("@") ? matrixHandle : `@${matrixHandle}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 min-w-0 flex-1 group focus-visible:outline-none focus-visible:underline"
              >
                <SocialIcon platform="matrix" className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Matrix Protocol
                  </span>
                  <span className="font-geist text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 truncate font-medium transition-colors">
                    {matrixHandle}
                  </span>
                </div>
              </a>
              <button
                type="button"
                onClick={() => handleCopy("matrix", matrixHandle)}
                aria-label={isId ? "Salin Handle Matrix" : "Copy Matrix Handle"}
                className="min-h-[44px] px-3 rounded-lg hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.06] text-xs font-geist font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                {copiedId === "matrix" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    <span className="text-emerald-700 dark:text-emerald-300">
                      {isId ? "Tersalin" : "Copied"}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isId ? "Salin" : "Copy"}</span>
                  </>
                )}
              </button>
            </div>
          )}

          {communityLinks.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 flex items-center justify-between gap-3 group min-h-[52px] hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <div className="flex items-center gap-3 min-w-0">
                <SocialIcon platform={item.platform} className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 capitalize">
                    {item.platform}
                  </span>
                  <span className="font-geist text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 truncate font-medium transition-colors">
                    {item.label || item.url.replace(/^https?:\/\//i, "")}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mr-1" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </GsapReveal>
  );
}

export default CommunityChannels;

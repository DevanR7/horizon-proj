"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import type { CommunityChannelsProps } from "../types";

export function CommunityChannels({
  discordUserId,
  matrixHandle,
  communityLinks,
  isId,
}: CommunityChannelsProps) {
  const [copiedDiscord, setCopiedDiscord] = useState(false);
  const [copiedMatrix, setCopiedMatrix] = useState(false);

  const handleCopyDiscord = (tag: string) => {
    navigator.clipboard.writeText(tag);
    setCopiedDiscord(true);
    setTimeout(() => setCopiedDiscord(false), 2000);
  };

  const handleCopyMatrix = (handle: string) => {
    navigator.clipboard.writeText(handle);
    setCopiedMatrix(true);
    setTimeout(() => setCopiedMatrix(false), 2000);
  };

  return (
    <div className="bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-6 rounded-xl flex flex-col gap-3.5">
      <div className="flex flex-col gap-1">
        <h4 className="text-sm sm:text-base font-bold font-sans tracking-tight text-mono-text-primary">
          {isId ? "Jejaring Sosial & Komunitas" : "Community & Social Network"}
        </h4>
        <p className="text-xs text-mono-text-secondary font-sans leading-relaxed">
          {isId
            ? "Kanal interaksi informal, diskusi teknologi, serta aktivitas publik."
            : "Informal interactions, open tech discussions, and community updates."}
        </p>
      </div>

      <div className="flex flex-col gap-2 pt-1 border-t border-mono-border-subtle/80">
        {discordUserId && (
          <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group min-h-[44px]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                <SocialIcon platform="discord" className="w-3.5 h-3.5 text-mono-text-primary" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-sans text-[11px] text-mono-text-muted">Discord</span>
                <span className="font-sans text-xs text-mono-text-primary truncate font-medium">
                  {discordUserId}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopyDiscord(discordUserId)}
              className="min-w-[44px] min-h-[44px] p-2 rounded-md hover:bg-mono-surface-muted transition-colors text-mono-text-muted hover:text-mono-text-primary cursor-pointer flex items-center justify-center touch-manipulation"
              title={isId ? "Salin Discord User ID" : "Copy Discord User ID"}
            >
              {copiedDiscord ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}

        {matrixHandle && (
          <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group min-h-[44px]">
            <a
              href={`https://matrix.to/#/${encodeURIComponent(matrixHandle.startsWith("@") ? matrixHandle : `@${matrixHandle}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 min-w-0 flex-1 hover:text-mono-accent transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                <SocialIcon platform="matrix" className="w-3.5 h-3.5 text-mono-text-primary" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-sans text-[11px] text-mono-text-muted">Matrix Protocol</span>
                <span className="font-sans text-xs text-mono-text-primary truncate font-medium">
                  {matrixHandle}
                </span>
              </div>
            </a>
            <button
              type="button"
              onClick={() => handleCopyMatrix(matrixHandle)}
              className="min-w-[44px] min-h-[44px] p-2 rounded-md hover:bg-mono-surface-muted transition-colors text-mono-text-muted hover:text-mono-text-primary cursor-pointer flex items-center justify-center touch-manipulation"
              title={isId ? "Salin Handle Matrix" : "Copy Matrix Handle"}
            >
              {copiedMatrix ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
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
            className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group min-h-[44px]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                <SocialIcon platform={item.platform} className="w-3.5 h-3.5 text-mono-text-primary" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-sans text-[11px] text-mono-text-muted capitalize">
                  {item.platform}
                </span>
                <span className="font-sans text-xs text-mono-text-primary truncate font-medium">
                  {item.label || item.url.replace(/^https?:\/\//i, "")}
                </span>
              </div>
            </div>
          </a>
        ))}

        {/* Graceful preset if no community links are registered yet */}
        {communityLinks.length === 0 && !discordUserId && (
          <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle flex items-center justify-between text-xs text-mono-text-muted">
            <span>
              {isId
                ? "Instagram & Komunitas tersedia via profil sosial."
                : "Social networks accessible via profile links."}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default CommunityChannels;


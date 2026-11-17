"use client";

import React, { useState } from "react";
import { Mail, Copy, Check, ArrowUpRight } from "lucide-react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import type { ProfessionalChannelsProps } from "../types";

export function ProfessionalChannels({
  email = "devtjen@gmail.com",
  phone = "+62 822 8945 9292",
  githubUrl,
  githubUsername = "DevanR7",
  linkedinUrl,
  activeSocialLinks,
  isId,
}: ProfessionalChannelsProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  // Format clean handle for LinkedIn
  const displayLinkedinUrl = linkedinUrl || "https://linkedin.com/in/dev-tjn";
  const cleanLinkedinHandle = displayLinkedinUrl
    .replace(/^https?:\/\/(www\.)?linkedin\.com\/(in\/)?/i, "")
    .replace(/\/$/, "");

  // Format clean handle for GitHub
  const displayGithubUsername = githubUsername || "DevanR7";
  const displayGithubUrl = githubUrl || `https://github.com/${displayGithubUsername}`;
  const cleanGithubHandle = displayGithubUsername;

  // WhatsApp configuration from profile.phone or socialLinks
  const whatsappSocial = activeSocialLinks.find(
    (item) => item.platform?.toLowerCase() === "whatsapp"
  );
  const rawPhone = whatsappSocial?.url || phone || "+62 822 8945 9292";
  const cleanPhoneDigits = rawPhone.replace(/\D/g, "");
  const normalizedWaDigits = cleanPhoneDigits.startsWith("0")
    ? `62${cleanPhoneDigits.slice(1)}`
    : cleanPhoneDigits;
  const whatsappUrl = whatsappSocial?.url?.startsWith("http")
    ? whatsappSocial.url
    : `https://wa.me/${normalizedWaDigits}`;
  const whatsappDisplay = rawPhone.startsWith("+")
    ? rawPhone
    : `+${normalizedWaDigits}`;

  return (
    <div className="bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-7 rounded-xl flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <span className="font-sans text-xs text-mono-text-muted font-medium">
          {isId ? "Kanal Komunikasi & Direktori" : "Communication Channels & Directory"}
        </span>
        <h3 className="text-lg sm:text-xl font-bold font-sans tracking-tight text-mono-text-primary">
          {isId ? "Prioritas Profesional & Teknis" : "Professional & Technical Priority"}
        </h3>
        <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans">
          {isId
            ? "Saluran prioritas untuk inisiasi penawaran kerja sama, peluang karier, dan korespondensi teknis."
            : "Priority channels for collaboration offers, career opportunities, and technical correspondence."}
        </p>
      </div>

      <div className="flex flex-col gap-2.5 pt-2 border-t border-mono-border-subtle/80">
        {email && (
          <div className="p-3.5 sm:p-4 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                <Mail className="w-4 h-4 text-mono-text-primary" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-sans text-xs text-mono-text-muted">
                  {isId ? "Email Primer" : "Primary Email"}
                </span>
                <span className="font-sans text-xs sm:text-sm text-mono-text-primary truncate font-medium">
                  {email}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label={isId ? "Salin Alamat Email" : "Copy Email Address"}
                onClick={handleCopyEmail}
                className="min-w-[44px] min-h-[44px] p-2.5 rounded-lg hover:bg-mono-surface-muted transition-colors text-mono-text-muted hover:text-mono-text-primary cursor-pointer flex items-center justify-center touch-manipulation"
                title={isId ? "Salin Email" : "Copy Email"}
              >
                {copiedEmail ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              <a
                href={`mailto:${email}`}
                aria-label={isId ? "Kirim Email" : "Send Email"}
                className="min-w-[44px] min-h-[44px] p-2.5 rounded-lg hover:bg-mono-surface-muted transition-colors text-mono-text-muted hover:text-mono-text-primary flex items-center justify-center touch-manipulation"
                title={isId ? "Buka Email Client" : "Open Email Client"}
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}

        <a
          href={displayLinkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-3.5 sm:p-4 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group min-h-[44px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
              <SocialIcon platform="linkedin" className="w-4 h-4 text-mono-text-primary" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-sans text-xs text-mono-text-muted">LinkedIn</span>
              <span className="font-sans text-xs sm:text-sm text-mono-text-primary truncate font-medium">
                linkedin.com/in/{cleanLinkedinHandle}
              </span>
            </div>
          </div>
        </a>

        <a
          href={displayGithubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-3.5 sm:p-4 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group min-h-[44px]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
              <SocialIcon platform="github" className="w-4 h-4 text-mono-text-primary" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-sans text-xs text-mono-text-muted">GitHub</span>
              <span className="font-sans text-xs sm:text-sm text-mono-text-primary truncate font-medium">
                github.com/{cleanGithubHandle}
              </span>
            </div>
          </div>
        </a>

        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3.5 sm:p-4 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group min-h-[44px]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                <SocialIcon platform="whatsapp" className="w-4 h-4 text-mono-text-primary" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-sans text-xs text-mono-text-muted">WhatsApp</span>
                <span className="font-sans text-xs sm:text-sm text-mono-text-primary truncate font-medium">
                  {whatsappDisplay}
                </span>
              </div>
            </div>
          </a>
        )}
      </div>
    </div>
  );
}

export default ProfessionalChannels;


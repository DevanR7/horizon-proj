"use client";

import React, { useState } from "react";
import { Mail, Copy, Check, ArrowUpRight, KeyRound } from "lucide-react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { GsapReveal } from "@/components/ui/GsapReveal";
import type { ProfessionalChannelsProps } from "../types";

export function ProfessionalChannels({
  email = "devanramiroputratjen@gmail.com",
  phone = "+62 856-4761-5042",
  githubUrl,
  githubUsername = "DevanR7",
  linkedinUrl,
  pgpKey,
  activeSocialLinks,
  isId,
}: ProfessionalChannelsProps) {
  const [copiedField, setCopiedField] = useState<"email" | "pgp" | null>(null);

  const handleCopy = (field: "email" | "pgp", value?: string | null) => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 2000);
  };

  const displayLinkedinUrl = linkedinUrl || "https://linkedin.com/in/dev-tjn";
  const cleanLinkedinHandle = displayLinkedinUrl
    .replace(/^https?:\/\/(www\.)?linkedin\.com\/(in\/)?/i, "")
    .replace(/\/$/, "");

  const displayGithubUsername = githubUsername || "DevanR7";
  const displayGithubUrl = githubUrl || `https://github.com/${displayGithubUsername}`;

  const whatsappSocial = activeSocialLinks.find(
    (item) => item.platform?.toLowerCase() === "whatsapp"
  );
  const rawPhone = whatsappSocial?.url || phone || "+62 856-4761-5042";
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
    <GsapReveal delay={0.08} yOffset={14} duration={0.55}>
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg sm:text-xl font-bold font-geist tracking-tight text-slate-900 dark:text-white">
            {isId ? "Kanal Komunikasi Prioritas" : "Priority Dispatch Channels"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
            {isId
              ? "Hubungi langsung untuk penawaran peran teknis, konsultasi arsitektur, atau kolaborasi proyek."
              : "Direct lines for engineering roles, architecture consulting, and project initiation."}
          </p>
        </div>

        {/* Hairline Editorial Ledger (Zero Nested Boxes) */}
        <div className="border-y border-slate-900/12 dark:border-white/12 divide-y divide-slate-900/10 dark:divide-white/10">
          {email && (
            <div className="py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <Mail className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isId ? "Email Primer" : "Primary Email"}
                  </span>
                  <a
                    href={`mailto:${email}`}
                    className="font-geist text-sm text-slate-900 dark:text-white hover:text-sky-700 dark:hover:text-sky-300 truncate font-medium transition-colors focus-visible:outline-none focus-visible:underline"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy("email", email)}
                  aria-label={isId ? "Salin Alamat Email" : "Copy Email Address"}
                  className="min-h-[44px] px-3 rounded-lg hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.06] text-xs font-geist font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  {copiedField === "email" ? (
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
                <a
                  href={`mailto:${email}`}
                  aria-label={isId ? "Buka Aplikasi Email" : "Open Email Client"}
                  className="min-w-[44px] min-h-[44px] rounded-lg hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.06] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors inline-flex items-center justify-center touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3.5 flex items-center justify-between gap-3 group min-h-[56px] hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <SocialIcon platform="whatsapp" className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    WhatsApp
                  </span>
                  <span className="font-geist text-sm text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 truncate font-medium transition-colors">
                    {whatsappDisplay}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mr-1" aria-hidden="true" />
            </a>
          )}

          <a
            href={displayLinkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-3.5 flex items-center justify-between gap-3 group min-h-[56px] hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <SocialIcon platform="linkedin" className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  LinkedIn
                </span>
                <span className="font-geist text-sm text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 truncate font-medium transition-colors">
                  linkedin.com/in/{cleanLinkedinHandle}
                </span>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mr-1" aria-hidden="true" />
          </a>

          <a
            href={displayGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-3.5 flex items-center justify-between gap-3 group min-h-[56px] hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <SocialIcon platform="github" className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  GitHub
                </span>
                <span className="font-geist text-sm text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 truncate font-medium transition-colors">
                  github.com/{displayGithubUsername}
                </span>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mr-1" aria-hidden="true" />
          </a>

          {pgpKey && pgpKey.trim() && (
            <div className="py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <KeyRound className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    PGP Fingerprint
                  </span>
                  <span className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate">
                    {pgpKey.trim()}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("pgp", pgpKey.trim())}
                aria-label={isId ? "Salin PGP Key" : "Copy PGP Key"}
                className="min-h-[44px] px-3 rounded-lg hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.06] text-xs font-geist font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                {copiedField === "pgp" ? (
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
        </div>
      </section>
    </GsapReveal>
  );
}

export default ProfessionalChannels;

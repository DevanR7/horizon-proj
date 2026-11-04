"use client";

import React, { useState } from "react";
import {
  Mail,
  Copy,
  Check,
  ArrowUpRight,
  Calendar,
  Globe,
  Code2,
} from "lucide-react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import type { SocialLinkItem } from "@/types/social";

interface ContactProfileCardProps {
  email?: string | null;
  githubUrl?: string | null;
  githubUsername?: string | null;
  linkedinUrl?: string | null;
  activeSocialLinks: SocialLinkItem[];
  isId: boolean;
}

export function ContactProfileCard({
  email = "contact@domain.id",
  githubUrl,
  githubUsername,
  linkedinUrl,
  activeSocialLinks,
  isId,
}: ContactProfileCardProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  // Format clean handle for LinkedIn
  const cleanLinkedinHandle = linkedinUrl
    ? linkedinUrl.replace(/^https?:\/\/(www\.)?linkedin\.com\/(in\/)?/i, "").replace(/\/$/, "")
    : "linkedin.com/in/profile";

  // Format clean handle for GitHub
  const cleanGithubHandle =
    githubUsername ||
    (githubUrl
      ? githubUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/$/, "")
      : "github.com/developer");

  return (
    <div className="lg:col-span-5 flex flex-col gap-6 w-full">
      <div className="bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-7 rounded-xl flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-xs text-mono-text-muted uppercase tracking-wider">
            {isId ? "Kanal Komunikasi & Direktori" : "Communication Channels & Directory"}
          </span>
          <h3 className="text-lg sm:text-xl font-bold font-sans tracking-tight text-mono-text-primary">
            {isId ? "Saluran Terverifikasi" : "Verified Direct Channels"}
          </h3>
          <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans">
            {isId
              ? "Silakan hubungi melalui saluran komunikasi prioritas di bawah ini atau jadwalkan sesi diskusi teknis langsung."
              : "Reach out through the verified priority channels below or schedule a direct technical sync."}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2 border-t border-mono-border-subtle/80">
          {/* Primary Email */}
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
                  <span className="font-mono text-xs sm:text-sm text-mono-text-primary truncate">
                    {email}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={isId ? "Salin Alamat Email" : "Copy Email Address"}
                  onClick={handleCopyEmail}
                  className="p-2 rounded-lg hover:bg-mono-surface-muted transition-colors text-mono-text-muted hover:text-mono-text-primary cursor-pointer"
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
                  className="p-2 rounded-lg hover:bg-mono-surface-muted transition-colors text-mono-text-muted hover:text-mono-text-primary"
                  title={isId ? "Buka Email Client" : "Open Email Client"}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          )}

          {/* LinkedIn */}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 sm:p-4 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                  <SocialIcon platform="linkedin" className="w-4 h-4 text-mono-text-primary" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-xs text-mono-text-muted">LinkedIn</span>
                  <span className="font-mono text-xs sm:text-sm text-mono-text-primary truncate">
                    linkedin.com/in/{cleanLinkedinHandle}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-mono-text-muted group-hover:text-mono-text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </a>
          )}

          {/* GitHub */}
          {(githubUrl || githubUsername) && (
            <a
              href={githubUrl || `https://github.com/${githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 sm:p-4 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                  <SocialIcon platform="github" className="w-4 h-4 text-mono-text-primary" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-xs text-mono-text-muted">GitHub</span>
                  <span className="font-mono text-xs sm:text-sm text-mono-text-primary truncate">
                    github.com/{cleanGithubHandle}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-mono-text-muted group-hover:text-mono-text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </a>
          )}

          {/* Active Additional Social Links from Database */}
          {activeSocialLinks
            .filter(
              (item) =>
                item.url &&
                !item.url.includes("linkedin.com") &&
                !item.url.includes("github.com") &&
                item.platform?.toLowerCase() !== "email"
            )
            .map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 sm:p-4 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                    <SocialIcon
                      platform={item.platform}
                      className="w-4 h-4 text-mono-text-primary"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-sans text-xs text-mono-text-muted capitalize">
                      {item.platform}
                    </span>
                    <span className="font-mono text-xs sm:text-sm text-mono-text-primary truncate">
                      {item.label || item.url.replace(/^https?:\/\//i, "")}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-mono-text-muted group-hover:text-mono-text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
              </a>
            ))}

          {/* Cal.com / Technical Discovery session */}
          {!activeSocialLinks.some(
            (i) => i.url?.includes("cal.com") || i.platform?.toLowerCase() === "cal"
          ) && (
            <a
              href={`mailto:${email}?subject=Technical%20Discovery%20Session%20Request`}
              className="p-3.5 sm:p-4 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors flex items-center justify-between group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-mono-surface-muted flex items-center justify-center text-mono-text-primary shrink-0 border border-mono-border-subtle">
                  <Calendar className="w-4 h-4 text-mono-text-primary" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-sans text-xs text-mono-text-muted">
                    {isId ? "Sesi Eksplorasi Teknis" : "Technical Discovery Session"}
                  </span>
                  <span className="font-mono text-xs sm:text-sm text-mono-text-primary truncate">
                    {isId ? "Jadwalkan Diskusi 30 Menit" : "Schedule 30-min Sync"}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-mono-text-muted group-hover:text-mono-text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default ContactProfileCard;

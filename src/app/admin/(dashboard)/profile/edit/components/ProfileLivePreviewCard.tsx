"use client";

import React from "react";
import {
  Sparkles,
  User,
  Globe,
  Mail,
  FileText,
  MapPin,
  Phone,
  Download,
  ExternalLink,
} from "lucide-react";
import { AdminCard } from "@/components/admin";
import { RotatingStaggeredText, StaggeredText } from "@/components/ui/StaggeredText";
import { GithubIcon, LinkedinIcon, SocialIcon } from "@/components/ui";
import { SocialLinkItem } from "@/types/social";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileLivePreviewCardProps {
  previewAvatar: string;
  previewName: string;
  titles: string[];
  previewBio: string;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  cvUrl?: string | null;
  availability?: string | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  socialLinks?: SocialLinkItem[];
}

export function ProfileLivePreviewCard({
  previewAvatar,
  previewName,
  titles,
  previewBio,
  email,
  phone,
  location,
  cvUrl,
  availability,
  githubUrl,
  linkedinUrl,
  socialLinks,
}: ProfileLivePreviewCardProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <AdminCard className="relative overflow-hidden font-sans border-zinc-200/90 dark:border-[#27272a] shadow-xs">
      <div className="absolute top-0 right-0 w-44 h-44 bg-[#800020]/8 dark:bg-[#800020]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header with Live indicator */}
      <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200/90 dark:border-[#27272a] text-xs">
        <div className="flex items-center gap-2 text-[#800020] dark:text-[#ffb2b6] font-semibold font-geist">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{pDict.livePreviewCardTitle}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-geist text-emerald-600 dark:text-emerald-400 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {pDict.livePreviewSynced}
        </span>
      </div>

      <div className="mt-5 flex flex-col items-center text-center">
        {/* Availability Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 mb-4 max-w-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
          <span className="truncate">{availability || "Available for high-impact advisory & development"}</span>
        </div>

        {/* Vertical Cutout Box Preview */}
        <div className="w-36 h-48 rounded-2xl bg-gradient-to-b from-stone-900 via-zinc-900 to-black border border-[#800020]/30 dark:border-[#ffb2b6]/20 p-2 flex items-end justify-center overflow-hidden shadow-xl mb-4 relative group">
          {previewAvatar ? (
            <img
              src={previewAvatar}
              alt={previewName}
              className="max-h-full max-w-full object-contain filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500">
              <User className="w-12 h-12 opacity-30" />
              <span className="text-[10px] font-sans mt-1 opacity-60">{pDict.previewNoPhoto}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black to-transparent pointer-events-none" />
          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-[9px] font-geist font-medium text-amber-300 border border-amber-500/30">
            {pDict.previewCutoutBadge}
          </span>
        </div>

        {/* Full Name */}
        <h2 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight font-geist">
          {previewName || "Devan Ramiro"}
        </h2>

        {/* Rotating Staggered Text Title */}
        <div className="min-h-[22px] flex items-center justify-center mt-1">
          {titles.length > 1 ? (
            <RotatingStaggeredText
              words={titles}
              duration={2800}
              animationDuration={0.35}
              segmentBy="chars"
              direction="top"
              blur={true}
              delay={20}
              className="text-xs text-[#800020] dark:text-[#ffb2b6] font-sans font-semibold"
            />
          ) : (
            <StaggeredText
              text={titles[0] || "Software Architect"}
              as="span"
              segmentBy="chars"
              direction="top"
              blur={true}
              delay={20}
              duration={0.35}
              className="text-xs text-[#800020] dark:text-[#ffb2b6] font-sans font-semibold"
            />
          )}
        </div>

        {/* Location & Contact Meta */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">
          {location && (
            <span className="inline-flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 px-2 py-0.5 rounded-md border border-zinc-200/80 dark:border-zinc-700/60">
              <MapPin className="w-3 h-3 text-sky-500" />
              <span className="truncate max-w-[130px]">{location}</span>
            </span>
          )}
          {email && (
            <span className="inline-flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 px-2 py-0.5 rounded-md border border-zinc-200/80 dark:border-zinc-700/60">
              <Mail className="w-3 h-3 text-rose-500" />
              <span className="truncate max-w-[130px]">{email}</span>
            </span>
          )}
          {phone && (
            <span className="inline-flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 px-2 py-0.5 rounded-md border border-zinc-200/80 dark:border-zinc-700/60">
              <Phone className="w-3 h-3 text-emerald-500" />
              <span className="truncate max-w-[110px]">{phone}</span>
            </span>
          )}
        </div>

        {/* Bio Preview Snippet */}
        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-3.5 leading-relaxed text-center line-clamp-3 italic">
          &ldquo;{previewBio || pDict.bioEmptyFallback}&rdquo;
        </p>

        {/* Download CV Action Button (if uploaded) */}
        {cvUrl && (
          <div className="mt-4 w-full">
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold bg-[#800020]/10 hover:bg-[#800020]/15 text-[#800020] dark:text-[#ffb2b6] border border-[#800020]/25 transition-colors shadow-xs"
            >
              <FileText className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
              <span>{pDict.previewViewCv}</span>
              <Download className="w-3 h-3 opacity-70" />
            </a>
          </div>
        )}
      </div>

      {/* Footer Social & External Navigation */}
      <div className="mt-5 pt-3.5 border-t border-zinc-200/90 dark:border-[#27272a] flex items-center justify-between">
        <span className="text-[11px] text-zinc-400 font-sans">{pDict.previewDirectLinks}</span>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {socialLinks && socialLinks.length > 0 ? (
            socialLinks
              .filter((item) => item.isEnabled && item.url)
              .map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${item.label}${item.username ? ` (${item.username})` : ""}`}
                  className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 hover:bg-[#800020]/10 dark:hover:bg-[#800020]/20 text-zinc-700 dark:text-zinc-300 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
                >
                  <SocialIcon platform={item.icon || item.platform} className="w-3.5 h-3.5" />
                </a>
              ))
          ) : (
            <>
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="GitHub"
                  className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors"
                >
                  <GithubIcon className="w-3.5 h-3.5" />
                </a>
              )}
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="LinkedIn"
                  className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-blue-600 dark:text-blue-400 transition-colors"
                >
                  <LinkedinIcon className="w-3.5 h-3.5" />
                </a>
              )}
            </>
          )}
          <a
            href="/about"
            target="_blank"
            title={pDict.statOpenAbout}
            className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[#800020] dark:text-[#ffb2b6] transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </AdminCard>
  );
}

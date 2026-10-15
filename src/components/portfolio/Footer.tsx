"use client";

import Link from "next/link";
import {
  ArrowUp,
} from "lucide-react";
import { AnimatedHorizonLogo } from "@/components/ui/AnimatedHorizonLogo";
import { InteractiveBrandText } from "@/components/portfolio/InteractiveBrandText";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { parseSocialLinks, SocialLinkItem } from "@/types/social";

export interface FooterProps {
  displayName?: string;
  location?: string | null;
  email?: string | null;
  bio?: string | null;
  githubUrl?: string | null;
  githubUsername?: string | null;
  linkedinUrl?: string | null;
  socialLinks?: SocialLinkItem[] | string | null;
  pgpKey?: string | null;
  matrixHandle?: string | null;
  featuredProjects?: { id: number; title: string; slug: string }[];
}

export function Footer({
  displayName = "Horizon",
  location = "Jakarta, ID",
  email,
  githubUrl,
  githubUsername,
  linkedinUrl,
  socialLinks,
  pgpKey,
  matrixHandle,
  featuredProjects = [],
}: FooterProps) {
  const { t } = useLanguage();

  const parsedSocialLinks = Array.isArray(socialLinks)
    ? socialLinks
    : parseSocialLinks(socialLinks, { githubUrl, githubUsername, linkedinUrl });
  const activeSocialLinks = parsedSocialLinks.filter((i) => i.isEnabled && i.url);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="w-full bg-[#fcfaf6] dark:bg-[#100e0c] border-t border-zinc-200 dark:border-[#2E2A27] pt-16 pb-12 relative overflow-hidden font-sans transition-colors z-10">
      {/* Top Subtle Gradient Accent Line matching Atelier Editorial reference */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#C29B72]/40 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Multi-Column Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-zinc-200 dark:border-[#2E2A27]">
          {/* Brand & Systems Architecture Column (lg:col-span-5) */}
          <div className="md:col-span-12 lg:col-span-5 flex flex-col gap-4 text-left">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Horizon Logo Home"
                className="flex items-center justify-center p-1 -m-1 text-zinc-900 dark:text-white hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors shrink-0"
              >
                <AnimatedHorizonLogo size={24} className="text-zinc-900 dark:text-white" />
              </Link>
              <div className="flex flex-col">
                <InteractiveBrandText showSubtitle={false} />
                <span className="text-[10px] font-sans font-medium text-[#C29B72] dark:text-[#e9bf93] tracking-wider uppercase mt-0.5">
                  REDOX SYSTEMS ARCHITECTURE
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-[#A8A29E] leading-relaxed font-normal max-w-md">
              <Trans>{t.footer.brandDesc}</Trans>
            </p>
          </div>

          {/* Navigation Column (lg:col-span-3) */}
          <div className="md:col-span-5 lg:col-span-3 flex flex-col gap-3.5 text-left">
            <span className="font-sans text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              <Trans>{t.footer.navigation}</Trans>
            </span>
            <ul className="flex flex-col gap-2.5 text-xs sm:text-[13px] font-sans text-zinc-600 dark:text-[#A8A29E]">
              <li>
                <Link className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors" href="/">
                  <Trans>{t.nav.home}</Trans>
                </Link>
              </li>
              <li>
                <Link className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors" href="/about">
                  <Trans>{t.nav.about}</Trans>
                </Link>
              </li>
              <li>
                <Link className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors" href="/process">
                  <Trans>{t.nav.process}</Trans>
                </Link>
              </li>
              <li>
                <Link className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors" href="/projects">
                  <Trans>{t.nav.projects || t.nav.caseStudies}</Trans>
                </Link>
              </li>
              <li>
                <Link className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors" href="/experience">
                  <Trans>{t.nav.experience}</Trans>
                </Link>
              </li>
              <li>
                <Link className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors" href="/certificates">
                  <Trans>{t.nav.certificates}</Trans>
                </Link>
              </li>
              <li>
                <Link className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors" href="/activities">
                  <Trans>{t.nav.activities}</Trans>
                </Link>
              </li>
              <li>
                <Link className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors" href="/contact">
                  <Trans>{t.nav.contact}</Trans>
                </Link>
              </li>
            </ul>
          </div>

          {/* Network & Contact Column (lg:col-span-4) */}
          <div className="md:col-span-7 lg:col-span-4 flex flex-col gap-3.5 text-left">
            <span className="font-sans text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              <Trans>{t.footer.networkAndContact}</Trans>
            </span>

            {/* Network Social Channels */}
            {activeSocialLinks && activeSocialLinks.length > 0 ? (
              <ul className="flex flex-col gap-1.5 text-xs sm:text-[13px] font-sans text-zinc-600 dark:text-[#A8A29E]">
                {activeSocialLinks.map((item) => {
                  const rawHandle = item.username?.trim();
                  const handle = rawHandle
                    ? rawHandle.startsWith("@") || rawHandle.startsWith("in/") || rawHandle.startsWith("/")
                      ? rawHandle
                      : `@${rawHandle}`
                    : null;

                  return (
                    <li key={item.id}>
                      <a
                        className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors grid grid-cols-[104px_1fr] items-center gap-2.5 py-1.5 px-2 -mx-2 rounded-lg hover:bg-zinc-100/70 dark:hover:bg-[#1C1917]/80 group"
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        title={`${item.label}${handle ? ` (${handle})` : ""}`}
                      >
                        {/* 1. Platform Icon + Label */}
                        <span className="flex items-center gap-2 min-w-0">
                          <SocialIcon
                            platform={item.icon || item.platform}
                            className="w-4 h-4 opacity-75 group-hover:opacity-100 text-[#C29B72] dark:text-[#e9bf93] transition-opacity shrink-0"
                          />
                          <span className="font-medium text-zinc-800 dark:text-[#E7E2D8] group-hover:text-[#C29B72] dark:group-hover:text-[#e9bf93] transition-colors whitespace-nowrap text-xs sm:text-[13px]">
                            {item.label}
                          </span>
                        </span>

                        {/* 2. UserID / Handle */}
                        <span className="min-w-0 text-left">
                          {handle && (
                            <span className="text-[11px] text-zinc-400 dark:text-[#78716C] font-sans truncate block group-hover:text-zinc-600 dark:group-hover:text-[#A8A29E] transition-colors">
                              {handle}
                            </span>
                          )}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="flex flex-col gap-1.5 text-xs font-sans text-zinc-500 dark:text-[#A8A29E]">
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors grid grid-cols-[104px_1fr] items-center gap-2.5 py-1.5 px-2 -mx-2 rounded-lg hover:bg-zinc-100/70 dark:hover:bg-[#1C1917]/80 group"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <SocialIcon platform="github" className="w-4 h-4 opacity-75 group-hover:opacity-100 text-[#C29B72] dark:text-[#e9bf93] transition-opacity shrink-0" />
                      <span className="font-medium text-zinc-800 dark:text-[#E7E2D8] group-hover:text-[#C29B72] dark:group-hover:text-[#e9bf93] transition-colors whitespace-nowrap">GitHub</span>
                    </span>
                    <span className="min-w-0 text-left text-[11px] text-zinc-400 dark:text-[#78716C] font-sans truncate">@github</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors grid grid-cols-[104px_1fr] items-center gap-2.5 py-1.5 px-2 -mx-2 rounded-lg hover:bg-zinc-100/70 dark:hover:bg-[#1C1917]/80 group"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <SocialIcon platform="linkedin" className="w-4 h-4 opacity-75 group-hover:opacity-100 text-[#C29B72] dark:text-[#e9bf93] transition-opacity shrink-0" />
                      <span className="font-medium text-zinc-800 dark:text-[#E7E2D8] group-hover:text-[#C29B72] dark:group-hover:text-[#e9bf93] transition-colors whitespace-nowrap">LinkedIn</span>
                    </span>
                    <span className="min-w-0 text-left text-[11px] text-zinc-400 dark:text-[#78716C] font-sans truncate">in/profile</span>
                  </a>
                </li>
              </ul>
            )}
          </div>
        </div>

        {/* Bottom Sub-Footer Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs text-zinc-500 dark:text-[#A8A29E] font-sans">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 sm:gap-3">
            <span className="text-[11px] sm:text-xs">
              &copy; {new Date().getFullYear()} <Trans>{t.footer.copyright}</Trans>
            </span>
          </div>

          <div className="flex items-center gap-5 text-[11px] sm:text-xs font-medium">
            <button
              type="button"
              onClick={scrollToTop}
              className="hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors flex items-center gap-1 cursor-pointer"
              aria-label={t.footer.top}
            >
              <ArrowUp className="w-3.5 h-3.5 text-[#C29B72] dark:text-[#e9bf93] shrink-0" />
              <span><Trans>{t.footer.top}</Trans></span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

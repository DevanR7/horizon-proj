"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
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
  featuredProjects?: { id: number; title: string; slug: string }[];
  themeScheme?: "atelier" | "monochrome";
  appEnvironment?: string | null;
  appNode?: string | null;
}

export function Footer({
  displayName = "Devan Ramiro Putra, Tjen",
  location = "Semarang, Indonesia",
  email,
  githubUrl,
  githubUsername,
  linkedinUrl,
  socialLinks,
  featuredProjects = [],
  themeScheme = "monochrome",
  appEnvironment,
  appNode,
}: FooterProps) {
  const { t } = useLanguage();
  const isMono = themeScheme === "monochrome";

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
    <footer
      className={`w-full pt-7 pb-8 sm:py-7 relative overflow-hidden font-sans transition-colors z-10 ${
        isMono
          ? "bg-mono-canvas border-t border-mono-border-subtle"
          : "bg-white dark:bg-[#0b0f17] border-t border-slate-200 dark:border-slate-800"
      }`}
    >
      {/* Top Subtle Gradient Accent Line matching Monochrome or Atelier */}
      <div
        className={`absolute top-0 inset-x-0 h-px pointer-events-none ${
          isMono
            ? "bg-gradient-to-r from-transparent via-mono-accent/35 to-transparent"
            : "bg-gradient-to-r from-transparent via-sky-500/40 to-transparent"
        }`}
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Multi-Column Main Footer Grid */}
        <div
          className={`grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 pb-5 ${
            isMono
              ? "border-b border-mono-border-subtle"
              : "border-b border-slate-200 dark:border-slate-800"
          }`}
        >
          {/* Brand & Systems Architecture Column (lg:col-span-5) */}
          <div className="md:col-span-12 lg:col-span-5 flex flex-col gap-4 text-left">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Horizon Logo Home"
                className={`flex items-center justify-center p-1 -m-1 transition-colors shrink-0 ${
                  isMono
                    ? "text-mono-text-primary hover:text-mono-accent"
                    : "text-zinc-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-400"
                }`}
              >
                <AnimatedHorizonLogo
                  size={24}
                  className={isMono ? "text-mono-text-primary" : "text-zinc-900 dark:text-white"}
                />
              </Link>
              <div className="flex flex-col">
                <InteractiveBrandText showSubtitle={false} />
                <span
                  className={`text-[11px] font-sans font-semibold tracking-wider uppercase mt-0.5 ${
                    isMono
                      ? "text-sky-700 dark:text-mono-accent"
                      : "text-sky-700 dark:text-sky-400"
                  }`}
                >
                  <Trans>{t.footer.brandSub}</Trans>
                </span>
              </div>
            </div>

            <p
              className={`text-xs sm:text-[13px] leading-relaxed font-normal max-w-md ${
                isMono
                  ? "text-slate-600 dark:text-mono-text-muted"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <Trans>{t.footer.brandDesc}</Trans>
            </p>
          </div>

          {/* Navigation Column (lg:col-span-3) */}
          <div className="md:col-span-5 lg:col-span-3 flex flex-col gap-2 text-left">
            <span
              className={`font-sans text-xs font-bold uppercase tracking-wider ${
                isMono
                  ? "text-mono-text-primary"
                  : "text-zinc-900 dark:text-white"
              }`}
            >
              <Trans>{t.footer.navigation}</Trans>
            </span>
            <ul
              className={`flex flex-col gap-0 text-xs sm:text-[13px] font-sans ${
                isMono
                  ? "text-slate-700 dark:text-mono-text-secondary"
                  : "text-slate-700 dark:text-slate-300"
              }`}
            >
              <li>
                <Link
                  className={`inline-flex items-center py-1 ${
                    isMono
                      ? "hover:text-sky-700 dark:hover:text-mono-accent transition-colors"
                      : "hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                  }`}
                  href="/"
                >
                  <Trans>{t.nav.home}</Trans>
                </Link>
              </li>
              <li>
                <Link
                  className={`inline-flex items-center py-1 ${
                    isMono
                      ? "hover:text-sky-700 dark:hover:text-mono-accent transition-colors"
                      : "hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                  }`}
                  href="/about"
                >
                  <Trans>{t.nav.about}</Trans>
                </Link>
              </li>
              <li>
                <Link
                  className={`inline-flex items-center py-1 ${
                    isMono
                      ? "hover:text-sky-700 dark:hover:text-mono-accent transition-colors"
                      : "hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                  }`}
                  href="/about#process"
                >
                  <Trans>{t.nav.process}</Trans>
                </Link>
              </li>
              <li>
                <Link
                  className={`inline-flex items-center py-1 ${
                    isMono
                      ? "hover:text-sky-700 dark:hover:text-mono-accent transition-colors"
                      : "hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                  }`}
                  href="/projects"
                >
                  <Trans>{t.nav.projects}</Trans>
                </Link>
              </li>
              <li>
                <Link
                  className={`inline-flex items-center py-1 ${
                    isMono
                      ? "hover:text-sky-700 dark:hover:text-mono-accent transition-colors"
                      : "hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                  }`}
                  href="/experience"
                >
                  <Trans>{t.nav.experience}</Trans>
                </Link>
              </li>
              <li>
                <Link
                  className={`inline-flex items-center py-1 ${
                    isMono
                      ? "hover:text-sky-700 dark:hover:text-mono-accent transition-colors"
                      : "hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                  }`}
                  href="/certificates"
                >
                  <Trans>{t.nav.certificates}</Trans>
                </Link>
              </li>
              <li>
                <Link
                  className={`inline-flex items-center py-1 ${
                    isMono
                      ? "hover:text-sky-700 dark:hover:text-mono-accent transition-colors"
                      : "hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                  }`}
                  href="/contact"
                >
                  <Trans>{t.nav.contact}</Trans>
                </Link>
              </li>
            </ul>
          </div>

          {/* Network & Contact Column (lg:col-span-4) */}
          <div className="md:col-span-7 lg:col-span-4 flex flex-col gap-2 text-left">
            <span
              className={`font-sans text-xs font-bold uppercase tracking-wider ${
                isMono
                  ? "text-mono-text-primary"
                  : "text-zinc-900 dark:text-white"
              }`}
            >
              <Trans>{t.footer.networkAndContact}</Trans>
            </span>

            {/* Network Social Channels */}
            {activeSocialLinks && activeSocialLinks.length > 0 ? (
              <ul
                className={`flex flex-col gap-0.5 text-xs sm:text-[13px] font-sans ${
                  isMono
                    ? "text-mono-text-secondary"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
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
                        className={`transition-colors grid grid-cols-[104px_1fr] items-center gap-2.5 py-1.5 px-2.5 -mx-2.5 rounded-lg group ${
                          isMono
                            ? "hover:bg-mono-surface-muted hover:text-mono-text-primary"
                            : "hover:bg-slate-100/70 dark:hover:bg-slate-800/80 hover:text-sky-700 dark:hover:text-sky-400"
                        }`}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        title={`${item.label}${handle ? ` (${handle})` : ""}`}
                      >
                        {/* 1. Platform Icon + Label */}
                        <span className="flex items-center gap-2 min-w-0">
                          <SocialIcon
                            platform={item.icon || item.platform}
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              isMono
                                ? "text-sky-700 dark:text-mono-accent"
                                : "text-sky-700 dark:text-sky-400"
                            }`}
                          />
                          <span
                            className={`font-medium whitespace-nowrap text-xs sm:text-[13px] transition-colors ${
                              isMono
                                ? "text-mono-text-primary group-hover:text-sky-700 dark:group-hover:text-mono-accent"
                                : "text-slate-800 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-400"
                            }`}
                          >
                            {item.label}
                          </span>
                        </span>

                        {/* 2. UserID / Handle */}
                        <span className="min-w-0 text-left">
                          {handle && (
                            <span
                              className={`text-[11px] font-sans truncate block transition-colors ${
                                isMono
                                  ? "text-slate-600 dark:text-slate-400 group-hover:text-mono-text-primary"
                                  : "text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200"
                              }`}
                            >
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
              <ul
                className={`flex flex-col gap-0.5 text-xs font-sans ${
                  isMono
                    ? "text-mono-text-secondary"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noreferrer"
                    className={`transition-colors grid grid-cols-[104px_1fr] items-center gap-2.5 py-1.5 px-2.5 -mx-2.5 rounded-lg group ${
                      isMono
                        ? "hover:bg-mono-surface-muted hover:text-mono-text-primary"
                        : "hover:bg-slate-100/70 dark:hover:bg-slate-800/80 hover:text-sky-700 dark:hover:text-sky-400"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <SocialIcon
                        platform="github"
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isMono
                            ? "text-sky-700 dark:text-mono-accent"
                            : "text-sky-700 dark:text-sky-400"
                        }`}
                      />
                      <span
                        className={`font-medium whitespace-nowrap ${
                          isMono
                            ? "text-mono-text-primary group-hover:text-sky-700 dark:group-hover:text-mono-accent"
                            : "text-slate-800 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-400"
                        }`}
                      >
                        GitHub
                      </span>
                    </span>
                    <span
                      className={`min-w-0 text-left text-[11px] font-sans truncate ${
                        isMono
                          ? "text-slate-600 dark:text-slate-400"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      @github
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className={`transition-colors grid grid-cols-[104px_1fr] items-center gap-2.5 py-1.5 px-2.5 -mx-2.5 rounded-lg group ${
                      isMono
                        ? "hover:bg-mono-surface-muted hover:text-mono-text-primary"
                        : "hover:bg-slate-100/70 dark:hover:bg-slate-800/80 hover:text-sky-700 dark:hover:text-sky-400"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <SocialIcon
                        platform="linkedin"
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isMono
                            ? "text-sky-700 dark:text-mono-accent"
                            : "text-sky-700 dark:text-sky-400"
                        }`}
                      />
                      <span
                        className={`font-medium whitespace-nowrap ${
                          isMono
                            ? "text-mono-text-primary group-hover:text-sky-700 dark:group-hover:text-mono-accent"
                            : "text-slate-800 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-400"
                        }`}
                      >
                        LinkedIn
                      </span>
                    </span>
                    <span
                      className={`min-w-0 text-left text-[11px] font-sans truncate ${
                        isMono
                          ? "text-slate-600 dark:text-slate-400"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      in/profile
                    </span>
                  </a>
                </li>
              </ul>
            )}
          </div>
        </div>

        {/* Bottom Sub-Footer Bar */}
        <div
          className={`pt-4 flex flex-col md:flex-row items-center justify-between gap-2.5 text-center md:text-left text-xs font-sans ${
            isMono
              ? "text-slate-600 dark:text-slate-400"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 sm:gap-3">
            <span className="text-[11px] sm:text-xs">
              &copy; {new Date().getFullYear()} <Trans>{t.footer.copyright}</Trans>
            </span>
            {(appEnvironment || appNode) && (
              <>
                <span className="text-slate-400 dark:text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-geist font-medium text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                  <span>{appEnvironment || "Production"}</span>
                  {appNode && (
                    <span className="text-slate-600 dark:text-slate-400">[{appNode}]</span>
                  )}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-5 text-xs font-medium">
            <button
              type="button"
              onClick={scrollToTop}
              className={`transition-colors inline-flex items-center gap-1.5 min-h-[44px] px-3 -mx-3 rounded-xl cursor-pointer ${
                isMono
                  ? "text-slate-700 dark:text-mono-text-secondary hover:text-sky-700 dark:hover:text-mono-accent"
                  : "text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400"
              }`}
              aria-label={t.footer.top}
            >
              <ArrowUp
                className={`w-3.5 h-3.5 shrink-0 ${
                  isMono ? "text-sky-700 dark:text-mono-accent" : "text-sky-700 dark:text-sky-400"
                }`}
                aria-hidden="true"
              />
              <span><Trans>{t.footer.top}</Trans></span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

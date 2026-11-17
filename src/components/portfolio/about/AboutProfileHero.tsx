"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useLanguage, T } from "@/context/LanguageContext";
import { PageHeaderItem } from "@/lib/page-headers-types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ProfileCard } from "@/components/ui/ProfileCard";

const PhotonKnot = dynamic(
  () => import("@/components/ui/PhotonKnot").then((m) => m.PhotonKnot),
  { ssr: false }
);
import { Download } from "lucide-react";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { hyphenateText } from "@/lib/syllabify";

export interface SocialLinkItem {
  id?: string;
  platform: string;
  label: string;
  url: string;
  username?: string;
  icon?: string;
  isEnabled?: boolean;
}

export interface ProfileData {
  name: string;
  title: string;
  bio: string;
  heroDesc?: string | null;
  avatarUrl?: string | null;
  cvUrl?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  githubUrl?: string | null;
  githubUsername?: string | null;
  linkedinUrl?: string | null;
  socialLinks?: string | null;
  availability?: string | null;
  socialProof?: string | null;
  ethosQuote?: string | null;
  ethosQuoteId?: string | null;
}

export interface AboutProfileHeroProps {
  profile?: ProfileData | null;
  header?: PageHeaderItem | null;
}

export function AboutProfileHero({ profile, header }: AboutProfileHeroProps) {
  const router = useRouter();
  const { language } = useLanguage();
  const isId = language === "id";

  // Parse multi-role titles dynamically
  const roleList = useMemo(() => {
    if (!profile?.title) {
      return [
        "Systems Analyst & Solution Architect",
        "Digital Marketing & Growth Strategist",
        "Creative Technologist & UI Engineer",
        "Full-Stack Web Developer",
      ];
    }
    const delimiter = profile.title.includes("//") ? "//" : " / ";
    return profile.title
      .split(delimiter)
      .map((r) => r.trim())
      .filter(Boolean);
  }, [profile?.title]);

  const primaryRole = roleList[0] || "Systems Analyst & Solution Architect";

  // Parse social links dynamically
  const socialLinks: SocialLinkItem[] = useMemo(() => {
    if (!profile?.socialLinks) return [];
    try {
      const parsed = JSON.parse(profile.socialLinks);
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => item.isEnabled !== false && item.url);
      }
    } catch {
      // Fallback if parsing fails
    }
    return [];
  }, [profile?.socialLinks]);

  // Combine dynamic social links + profile github / linkedin if available
  const allSocialLinks = useMemo(() => {
    const list: Array<{ platform: string; label: string; url: string }> = [];

    socialLinks.forEach((item) => {
      if (item.url) {
        list.push({
          platform: item.platform,
          label: item.label || item.platform,
          url: item.url,
        });
      }
    });

    const hasGithub = list.some((s) => s.platform.toLowerCase() === "github");
    if (!hasGithub && (profile?.githubUrl || profile?.githubUsername)) {
      list.unshift({
        platform: "github",
        label: "GitHub",
        url: profile.githubUrl || `https://github.com/${profile.githubUsername}`,
      });
    }

    const hasLinkedin = list.some((s) => s.platform.toLowerCase() === "linkedin");
    if (!hasLinkedin && profile?.linkedinUrl) {
      list.push({
        platform: "linkedin",
        label: "LinkedIn",
        url: profile.linkedinUrl,
      });
    }

    return list;
  }, [socialLinks, profile?.githubUrl, profile?.githubUsername, profile?.linkedinUrl]);

  // Fallbacks for avatar, name & handle
  const avatarSrc = profile?.avatarUrl || "/profile-placeholder.png";
  const name = profile?.name || "Devan Ramiro Putra, Tjen";

  // Prioritize Instagram handle from socialLinks -> GitHub username -> Name slug
  const instagramItem = socialLinks.find(
    (s) => s.platform.toLowerCase() === "instagram"
  );
  const instagramHandle = instagramItem?.username
    ? instagramItem.username.replace(/^@/, "").trim()
    : null;

  const handle =
    instagramHandle ||
    profile?.githubUsername?.toLowerCase() ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 12);

  const bioContent =
    profile?.bio ||
    (isId
      ? "Profesional multidisiplin yang berspesialisasi dalam analisis sistem informasi, arsitektur web modern, dan strategi pertumbuhan digital."
      : "Multidisciplinary professional specializing in systems analysis, modern web engineering, and digital growth strategy.");

  // Eyebrow tag: Clean, concise personal profile label (no wrapper badge, no beacon, customisable via CMS)
  const profileLabel = isId
    ? header?.tagId || "Profil Pribadi"
    : header?.tag || "Personal Profile";

  // Measure line-ends so bullets only appear BETWEEN items on the same line, NEVER trailing at line ends
  const rolesContainerRef = useRef<HTMLDivElement>(null);
  const [lineEndIndices, setLineEndIndices] = useState<number[]>([]);

  useEffect(() => {
    const el = rolesContainerRef.current;
    if (!el) return;

    const calculateLineEnds = () => {
      const items = Array.from(el.children) as HTMLElement[];
      if (items.length <= 1) {
        setLineEndIndices([items.length - 1]);
        return;
      }

      const ends: number[] = [];
      for (let i = 0; i < items.length - 1; i++) {
        const currentTop = items[i].offsetTop;
        const nextTop = items[i + 1].offsetTop;
        // If next item wraps to a new line (different offsetTop), current item ends the line
        if (nextTop > currentTop + 4) {
          ends.push(i);
        }
      }
      // The last item is always at the end of the list
      ends.push(items.length - 1);
      setLineEndIndices(ends);
    };

    calculateLineEnds();

    window.addEventListener("resize", calculateLineEnds);
    const ro = new ResizeObserver(calculateLineEnds);
    ro.observe(el);

    return () => {
      window.removeEventListener("resize", calculateLineEnds);
      ro.disconnect();
    };
  }, [roleList]);

  return (
    <section className="relative w-full pt-4 pb-12 sm:pb-16 overflow-visible">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Column: Photon Knot 3D + Profile Card */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-start relative">
          <ScrollReveal
            direction="up"
            distance={20}
            delay={0}
            className="w-full flex flex-col items-center relative overflow-visible"
          >
            {/* Photon Knot Background Canvas */}
            <div className="relative w-full max-w-[340px] sm:max-w-[360px] flex items-center justify-center">
              <div
                className="absolute -inset-16 sm:-inset-24 lg:-inset-28 pointer-events-auto z-0 flex items-center justify-center overflow-visible select-none"
              >
                <PhotonKnot
                  colors={["#38bdf8", "#0284c7"]}
                  shape="trefoil"
                  size={0.88}
                  glow={1.15}
                  edges={1.1}
                  bloom={0.7}
                  sheen={1.3}
                  threads={0.15}
                  flowSpeed={0.5}
                  rotationSpeed={0.4}
                  grain={0.2}
                  interactive={true}
                  draggable={true}
                  className="w-full h-full min-h-[460px] sm:min-h-[520px] opacity-90"
                />
              </div>

              {/* Profile Card Foreground (Holographic Foil, 3D Tilt, Clean Info) */}
              <ProfileCard
                avatarUrl={avatarSrc}
                miniAvatarUrl={avatarSrc}
                name={name}
                title={primaryRole}
                handle={handle}
                contactText={isId ? "Hubungi" : "Contact"}
                onContactClick={() => router.push("/contact")}
                showUserInfo={true}
                theme="dark"
                radius={20}
                holo={0.85}
                glare={0.45}
                enableTilt={true}
                tiltStrength={12}
                parallax={8}
                backdropType="threads"
                backdropText={name.toUpperCase()}
                className="relative z-10"
              />
            </div>
          </ScrollReveal>
        </div>

        {/* Right Column: Bio Narrative, Roles & Action Buttons */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <ScrollReveal direction="up" distance={20} delay={100}>
            {/* Eyebrow Tag: Clean typography, no beacon, no pill wrapper */}
            <div className="mb-3 flex justify-center lg:justify-start">
              <span className="font-geist font-semibold text-[11px] sm:text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                {profileLabel}
              </span>
            </div>

            {/* Full Name Heading (Centered on mobile, left-aligned on desktop) */}
            <h1 className="font-geist text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.15] mb-3 text-center lg:text-left">
              {name}
            </h1>

            {/* Disciplines Flow (Clear, aesthetic, no trailing bullet at line ends, flush across lines, centered on mobile) */}
            <div
              ref={rolesContainerRef}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-y-2 mb-5 text-xs sm:text-[13px] font-sans font-medium text-stone-700 dark:text-[#E2DFD8]"
            >
              {roleList.map((role, idx) => {
                const isLineEnd =
                  lineEndIndices.length > 0
                    ? lineEndIndices.includes(idx)
                    : idx === roleList.length - 1;

                return (
                  <span
                    key={idx}
                    className="inline-flex items-center"
                  >
                    <span
                      className="hover:text-stone-900 dark:hover:text-white transition-colors leading-relaxed tracking-wide"
                      style={{
                        hyphens: "manual",
                        wordBreak: "normal",
                        overflowWrap: "break-word",
                      }}
                      lang={isId ? "id" : "en"}
                    >
                      {hyphenateText(role)}
                    </span>
                    {!isLineEnd && (
                      <span
                        className="mx-2.5 sm:mx-3 text-sky-600/70 dark:text-sky-400/70 select-none text-[11px] sm:text-xs font-semibold inline-flex items-center"
                        aria-hidden="true"
                      >
                        •
                      </span>
                    )}
                  </span>
                );
              })}
            </div>

            {/* Narrative Bio (Text Justify with hyphenation for balanced word spacing) */}
            <div className="text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed font-light space-y-3 mb-6">
              <p
                className="whitespace-pre-line text-justify leading-relaxed"
                style={{
                  hyphens: "manual",
                  wordBreak: "normal",
                  overflowWrap: "break-word",
                }}
                lang={isId ? "id" : "en"}
              >
                {hyphenateText(bioContent)}
              </p>
            </div>

            {/* Actions & Verified Social Channels (Centered on mobile, left-aligned on desktop) */}
            {(profile?.cvUrl || allSocialLinks.length > 0) && (
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                {profile?.cvUrl && (
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-sans font-medium transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>
                      <T k="aboutPage.downloadCv" fallback="Download Verified CV" />
                    </span>
                  </a>
                )}

                {allSocialLinks.length > 0 && (
                  <div className="flex items-center gap-1 p-1 rounded-full bg-stone-100/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 backdrop-blur-sm">
                    {allSocialLinks.map((item, idx) => (
                      <a
                        key={idx}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={item.label}
                        aria-label={item.label}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-stone-600 dark:text-stone-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-white dark:hover:bg-slate-800 transition-all duration-200"
                      >
                        <SocialIcon platform={item.platform} className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export default AboutProfileHero;

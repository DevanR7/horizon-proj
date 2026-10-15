"use client";

import React from "react";
import { CheckCircle2, Award, Sparkles, ExternalLink } from "lucide-react";
import { Input, Button } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";

interface SocialHeroTabProps {
  availability: string;
  setAvailability: (val: string) => void;
  socialProof: string;
  setSocialProof: (val: string) => void;
}

export function SocialHeroTab({
  availability,
  setAvailability,
  socialProof,
  setSocialProof,
}: SocialHeroTabProps) {
  const { t } = useLanguage();
  const sDict = t.admin.social;

  // Split socialProof into parts if '|' separator is used
  const proofParts = socialProof
    ? socialProof.split("|").map((p) => p.trim()).filter(Boolean)
    : ["Trusted by Tier-1 Orgs", "$420M+ scale handled"];

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. Configuration Card */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-5">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-[#27272a]/70">
          <div>
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              {sDict.heroTitle}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
              {sDict.heroDesc}
            </p>
          </div>

          <Link href="/" target="_blank">
            <Button
              variant="outline"
              size="xs"
              leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              {sDict.viewHome}
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Input
            type="text"
            label={sDict.labelAvailability}
            placeholder={sDict.placeholderAvailability}
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            helperText={sDict.helperAvailability}
            leftIcon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
          />

          <Input
            type="text"
            label={sDict.labelSocialProof}
            placeholder={sDict.placeholderSocialProof}
            value={socialProof}
            onChange={(e) => setSocialProof(e.target.value)}
            helperText={sDict.helperSocialProof}
            leftIcon={<Award className="w-4 h-4 text-amber-500" />}
          />
        </div>
      </div>

      {/* 2. Live Interactive Hero Preview Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-zinc-900 to-[#121216] text-white border border-zinc-800 shadow-xl flex flex-col items-center justify-center text-center gap-5 relative overflow-hidden">
        {/* Background ambient lighting */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-[#800020]/25 blur-3xl pointer-events-none rounded-full" />

        <div className="flex items-center gap-2 text-[10px] uppercase font-mono tracking-wider text-zinc-400 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
          <Sparkles className="w-3 h-3 text-[#ffb2b6]" />
          <span>{sDict.heroPreviewTitle}</span>
        </div>

        {/* Hero Availability Pill */}
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-zinc-800/90 border border-zinc-700/80 shadow-md backdrop-blur-md">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <span className="text-xs font-semibold text-zinc-200 font-geist">
            {availability || "Available for advisory & full-stack development"}
          </span>
        </div>

        {/* Hero Title Mockup */}
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-geist text-white">
            High-Impact Software Engineering
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 font-sans max-w-md mx-auto">
            Architecting deterministic, resilient distributed backends and reactive modern web applications.
          </p>
        </div>

        {/* Hero Social Proof Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          {proofParts.map((part, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono font-medium text-zinc-300 shadow-xs"
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>{part}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { CheckCircle2, Award, ShieldCheck, Key, Radio } from "lucide-react";
import { Input } from "@/components/ui";
import { SocialLinkItem } from "@/types/social";
import { ProfileSocialLinksManager } from "./ProfileSocialLinksManager";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileSocialSecurityProps {
  socialLinks?: SocialLinkItem[];
  onSocialLinksChange?: (items: SocialLinkItem[]) => void;
  githubUrl?: string;
  onGithubChange?: (val: string) => void;
  linkedinUrl?: string;
  onLinkedinChange?: (val: string) => void;
  availability?: string;
  onAvailabilityChange?: (val: string) => void;
  defaultGithubUrl?: string | null;
  defaultLinkedinUrl?: string | null;
  defaultAvailability?: string | null;
  defaultSocialProof?: string | null;
  defaultPgpKey?: string | null;
  defaultMatrixHandle?: string | null;
}

export function ProfileSocialSecurity({
  socialLinks = [],
  onSocialLinksChange,
  githubUrl,
  onGithubChange,
  linkedinUrl,
  onLinkedinChange,
  availability,
  onAvailabilityChange,
  defaultGithubUrl,
  defaultLinkedinUrl,
  defaultAvailability,
  defaultSocialProof,
  defaultPgpKey,
  defaultMatrixHandle,
}: ProfileSocialSecurityProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Hidden inputs for backwards compatibility with legacy form handlers */}
      <input
        type="hidden"
        name="githubUrl"
        value={githubUrl !== undefined ? githubUrl : defaultGithubUrl || ""}
      />
      <input
        type="hidden"
        name="linkedinUrl"
        value={linkedinUrl !== undefined ? linkedinUrl : defaultLinkedinUrl || ""}
      />

      {/* 1. Flexible Social Links Manager */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-4">
        <ProfileSocialLinksManager
          socialLinks={socialLinks}
          onChange={(items) => onSocialLinksChange?.(items)}
          onGithubChange={onGithubChange}
          onLinkedinChange={onLinkedinChange}
        />
      </div>

      {/* 2. Status Ketersediaan & Social Proof Badge (Hero) */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-200/80 dark:border-[#27272a]/60">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span className="font-bold text-zinc-900 dark:text-white text-xs uppercase tracking-wider font-geist">
            {pDict.heroBadgeAvailabilityTitle}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Input
            type="text"
            label={pDict.labelAvailabilityPill}
            name="availability"
            leftIcon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            value={availability !== undefined ? availability : defaultAvailability || ""}
            onChange={(e) => onAvailabilityChange?.(e.target.value)}
            placeholder="Available for high-impact advisory & development"
            helperText={pDict.helperAvailabilityPill}
          />

          <Input
            type="text"
            label={pDict.labelSocialProof}
            name="socialProof"
            leftIcon={<Award className="w-4 h-4 text-amber-500" />}
            defaultValue={defaultSocialProof || ""}
            placeholder="Trusted by Tier-1 Orgs | $420M+ scale handled"
            helperText={pDict.helperSocialProof}
          />
        </div>
      </div>

      {/* 3. Security Credentials & Enclave Integration */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex flex-col gap-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-200/80 dark:border-[#27272a]/60">
          <ShieldCheck className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
          <span className="font-bold text-zinc-900 dark:text-white text-xs uppercase tracking-wider font-geist">
            {pDict.securityCredentialsTitle}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Input
            type="text"
            label={pDict.labelPgpKey}
            name="pgpKey"
            leftIcon={<Key className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            defaultValue={defaultPgpKey || ""}
            placeholder="4A7B 89CD EF01 2345 6789 ABCD EF01 2345 6789"
            helperText={pDict.helperPgpKey}
          />

          <Input
            type="text"
            label={pDict.labelMatrix}
            name="matrixHandle"
            leftIcon={<Radio className="w-4 h-4 text-emerald-500" />}
            defaultValue={defaultMatrixHandle || ""}
            placeholder="@devan:matrix.org"
            helperText={pDict.helperMatrix}
          />
        </div>
      </div>
    </div>
  );
}

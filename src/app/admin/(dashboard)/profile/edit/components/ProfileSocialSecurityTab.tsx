import React from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui";
import { ProfileSocialSecurity } from "./ProfileSocialSecurity";
import { SocialLinkItem } from "@/types/social";
import { ProfileData } from "../types";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileSocialSecurityTabProps {
  socialLinks: SocialLinkItem[];
  setSocialLinks: React.Dispatch<React.SetStateAction<SocialLinkItem[]>>;
  githubUrl: string;
  setGithubUrl: (val: string) => void;
  linkedinUrl: string;
  setLinkedinUrl: (val: string) => void;
  availability: string;
  setAvailability: (val: string) => void;
  profile: ProfileData | null;
  onPrevTab: () => void;
}

export function ProfileSocialSecurityTab({
  socialLinks,
  setSocialLinks,
  githubUrl,
  setGithubUrl,
  linkedinUrl,
  setLinkedinUrl,
  availability,
  setAvailability,
  profile,
  onPrevTab,
}: ProfileSocialSecurityTabProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="flex flex-col gap-5 animate-in fade-in-50 duration-200">
      {/* Dedicated Social Module Callout */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#800020]/10 via-[#800020]/5 to-transparent border border-[#800020]/25 dark:border-[#ffb2b6]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#800020]/15 dark:bg-[#ffb2b6]/15 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0">
            <span className="text-base font-bold">✨</span>
          </div>
          <div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white block font-geist">
              {t.admin.social.bannerFromProfileTitle}
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t.admin.social.bannerFromProfileDesc}
            </p>
          </div>
        </div>
        <a
          href="/admin/social"
          className="shrink-0 px-3 py-1.5 rounded-xl bg-[#800020] dark:bg-[#6b081e] text-white text-xs font-semibold hover:opacity-95 transition-opacity text-center"
        >
          {t.admin.social.bannerFromProfileBtn}
        </a>
      </div>

      <ProfileSocialSecurity
        socialLinks={socialLinks}
        onSocialLinksChange={setSocialLinks}
        githubUrl={githubUrl}
        onGithubChange={setGithubUrl}
        linkedinUrl={linkedinUrl}
        onLinkedinChange={setLinkedinUrl}
        availability={availability}
        onAvailabilityChange={setAvailability}
        defaultGithubUrl={profile?.githubUrl}
        defaultLinkedinUrl={profile?.linkedinUrl}
        defaultAvailability={profile?.availability}
        defaultSocialProof={profile?.socialProof}
        defaultPgpKey={profile?.pgpKey}
        defaultMatrixHandle={profile?.matrixHandle}
      />

      {/* Tab 3 Actions */}
      <div className="pt-4 border-t border-zinc-200/90 dark:border-[#27272a] flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPrevTab}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          {pDict.btnBackToCv}
        </Button>
        <span className="text-[11px] text-zinc-400 font-sans">
          {pDict.floatingSaveShortcutHint}
        </span>
      </div>
    </div>
  );
}

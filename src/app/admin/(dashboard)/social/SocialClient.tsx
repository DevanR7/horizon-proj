"use client";

import React, { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Share2,
  Radio,
  CheckCircle2,
  Eye,
  Save,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { Button, toast, TabSwitcher, LoadingOverlay } from "@/components/ui";
import {
  AdminPageHeader,
  AdminFloatingBar,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { parseSocialLinks, SocialLinkItem } from "@/types/social";
import { SocialStatsCards } from "./components/SocialStatsCards";
import { SocialLinksTab } from "./components/SocialLinksTab";
import { SocialPresenceTab } from "./components/SocialPresenceTab";
import { SocialHeroTab } from "./components/SocialHeroTab";
import { SocialLivePreviewTab } from "./components/SocialLivePreviewTab";
import { saveAllSocialConfigAction } from "./actions";

export interface SocialClientProps {
  initialProfile: {
    socialLinks?: string | null;
    githubUsername?: string | null;
    discordUserId?: string | null;
    wakatimeUser?: string | null;
    matrixHandle?: string | null;
    pgpKey?: string | null;
    availability?: string | null;
    socialProof?: string | null;
    githubUrl?: string | null;
    linkedinUrl?: string | null;
  } | null;
}

export type SocialTab = "LINKS" | "PRESENCE" | "HERO" | "PREVIEW";

export function SocialClient({ initialProfile }: SocialClientProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const sDict = t.admin.social;

  const [activeTab, setActiveTab] = useState<SocialTab>("LINKS");
  const [isPending, startTransition] = useTransition();

  // State initialization
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(() =>
    parseSocialLinks(initialProfile?.socialLinks, {
      githubUrl: initialProfile?.githubUrl,
      githubUsername: initialProfile?.githubUsername,
      linkedinUrl: initialProfile?.linkedinUrl,
    })
  );

  const [githubUsername, setGithubUsername] = useState(
    initialProfile?.githubUsername || "DevanR7"
  );
  const [discordUserId, setDiscordUserId] = useState(
    initialProfile?.discordUserId || ""
  );
  const [wakatimeUser, setWakatimeUser] = useState(
    initialProfile?.wakatimeUser || ""
  );
  const [matrixHandle, setMatrixHandle] = useState(
    initialProfile?.matrixHandle || ""
  );
  const [pgpKey, setPgpKey] = useState(initialProfile?.pgpKey || "");
  const [availability, setAvailability] = useState(
    initialProfile?.availability || "Available for high-impact advisory & development"
  );
  const [socialProof, setSocialProof] = useState(
    initialProfile?.socialProof || "Trusted by Tier-1 Orgs | $420M+ scale handled"
  );

  // Tabs definition
  const tabOptions = useMemo(
    () => [
      {
        id: "LINKS" as SocialTab,
        label: sDict.tabLinks,
        icon: <Share2 className="w-4 h-4" />,
      },
      {
        id: "PRESENCE" as SocialTab,
        label: sDict.tabPresence,
        icon: <Radio className="w-4 h-4" />,
      },
      {
        id: "HERO" as SocialTab,
        label: sDict.tabHero,
        icon: <CheckCircle2 className="w-4 h-4" />,
      },
      {
        id: "PREVIEW" as SocialTab,
        label: sDict.tabPreview,
        icon: <Eye className="w-4 h-4" />,
      },
    ],
    [sDict]
  );

  // Save all settings handler
  const handleSaveAll = () => {
    const formData = new FormData();
    formData.set("githubUsername", githubUsername);
    formData.set("discordUserId", discordUserId);
    formData.set("wakatimeUser", wakatimeUser);
    formData.set("matrixHandle", matrixHandle);
    formData.set("pgpKey", pgpKey);
    formData.set("availability", availability);
    formData.set("socialProof", socialProof);

    startTransition(async () => {
      const res = await saveAllSocialConfigAction(formData, socialLinks);
      if (res.success) {
        toast.success(sDict.toastSaved);
        router.refresh();
      } else {
        toast.error(res.error || sDict.toastSaveFailed);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 font-sans pb-32">
      <LoadingOverlay
        isVisible={isPending}
        fullScreen
        message="Menyimpan Pengaturan..."
        description="Menyinkronkan kanal sosial, Lanyard Discord, dan telemetri GitHub..."
      />

      {/* 1. Page Header with Public Link and Save Button */}
      <AdminPageHeader
        category={sDict.category}
        badgeText={sDict.badgeText}
        title={sDict.pageTitle}
        subtitle={sDict.pageSubtitle}
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Link href="/contact" target="_blank">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
              >
                {sDict.viewPublicContact}
              </Button>
            </Link>

            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveAll}
              disabled={isPending}
              leftIcon={<Save className="w-4 h-4" />}
              className="shadow-sm"
            >
              {sDict.btnSaveAll}
            </Button>
          </div>
        }
      />

      {/* 2. Top KPI Cards */}
      <SocialStatsCards
        socialLinks={socialLinks}
        githubUsername={githubUsername}
        discordUserId={discordUserId}
        matrixHandle={matrixHandle}
        pgpKey={pgpKey}
      />

      {/* 3. Navigation Tab Switcher */}
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-[#27272a] pb-1">
        <TabSwitcher
          tabs={tabOptions}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as SocialTab)}
        />
      </div>

      {/* 4. Tab Content */}
      <div className="pt-2">
        {activeTab === "LINKS" && (
          <div className="animate-in fade-in-50 duration-200">
            <SocialLinksTab
              socialLinks={socialLinks}
              onChange={setSocialLinks}
            />
          </div>
        )}

        {activeTab === "PRESENCE" && (
          <div className="animate-in fade-in-50 duration-200">
            <SocialPresenceTab
              githubUsername={githubUsername}
              setGithubUsername={setGithubUsername}
              discordUserId={discordUserId}
              setDiscordUserId={setDiscordUserId}
              wakatimeUser={wakatimeUser}
              setWakatimeUser={setWakatimeUser}
              matrixHandle={matrixHandle}
              setMatrixHandle={setMatrixHandle}
              pgpKey={pgpKey}
              setPgpKey={setPgpKey}
            />
          </div>
        )}

        {activeTab === "HERO" && (
          <div className="animate-in fade-in-50 duration-200">
            <SocialHeroTab
              availability={availability}
              setAvailability={setAvailability}
              socialProof={socialProof}
              setSocialProof={setSocialProof}
            />
          </div>
        )}

        {activeTab === "PREVIEW" && (
          <div className="animate-in fade-in-50 duration-200">
            <SocialLivePreviewTab
              socialLinks={socialLinks}
              githubUsername={githubUsername}
              discordUserId={discordUserId}
            />
          </div>
        )}
      </div>

      {/* 5. Sticky Bottom Action Floating Bar */}
      <AdminFloatingBar
        isLoading={isPending}
        saveLabel={sDict.btnSaveAll}
        cancelLabel={sDict.btnCancel}
        onSave={handleSaveAll}
        onCancel={() => router.refresh()}
      />
    </div>
  );
}

export default SocialClient;

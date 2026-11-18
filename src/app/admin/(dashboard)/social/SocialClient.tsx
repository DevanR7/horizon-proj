"use client";

import React, { useState, useTransition, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Share2,
  Radio,
  CheckCircle2,
  Eye,
  Save,
  ExternalLink,
} from "lucide-react";
import { Button, toast, TabSwitcher, LoadingOverlay, LoadingSkeleton } from "@/components/ui";
import {
  AdminPageHeader,
  AdminFloatingBar,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { parseSocialLinks, SocialLinkItem } from "@/types/social";
import { SocialStatsCards } from "./components/SocialStatsCards";
import { SocialLinksTab } from "./components/SocialLinksTab";
import { saveAllSocialConfigAction } from "./actions";

function TabLoadingFallback() {
  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] space-y-4 animate-fadeIn">
      <LoadingSkeleton className="h-6 w-48 rounded-lg" />
      <LoadingSkeleton className="h-4 w-72 rounded-md" />
      <div className="space-y-3 pt-3">
        <LoadingSkeleton className="h-12 w-full rounded-xl" />
        <LoadingSkeleton className="h-12 w-full rounded-xl" />
        <LoadingSkeleton className="h-24 w-full rounded-xl" />
      </div>
    </div>
  );
}

// Code-split heavy secondary tabs on-demand to reduce initial bundle size
const SocialPresenceTab = dynamic(
  () => import("./components/SocialPresenceTab").then((m) => m.SocialPresenceTab),
  { ssr: false, loading: () => <TabLoadingFallback /> }
);
const SocialHeroTab = dynamic(
  () => import("./components/SocialHeroTab").then((m) => m.SocialHeroTab),
  { ssr: false, loading: () => <TabLoadingFallback /> }
);
const SocialLivePreviewTab = dynamic(
  () => import("./components/SocialLivePreviewTab").then((m) => m.SocialLivePreviewTab),
  { ssr: false, loading: () => <TabLoadingFallback /> }
);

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
  const [availability, setAvailability] = useState(
    initialProfile?.availability || "Available for high-impact advisory & development"
  );
  const [socialProof, setSocialProof] = useState(
    initialProfile?.socialProof || "Trusted by Tier-1 Orgs | $420M+ scale handled"
  );

  // Save status state for feedback & floating bar animations
  const [saveStatus, setSaveStatus] = useState<"idle" | "changed" | "saving" | "saved">("idle");
  const [hasSocialSelection, setHasSocialSelection] = useState(false);

  // Initial snapshot to accurately track dirty state
  const initialData = useMemo(() => {
    return {
      linksJson: JSON.stringify(
        parseSocialLinks(initialProfile?.socialLinks, {
          githubUrl: initialProfile?.githubUrl,
          githubUsername: initialProfile?.githubUsername,
          linkedinUrl: initialProfile?.linkedinUrl,
        })
      ),
      githubUsername: initialProfile?.githubUsername || "DevanR7",
      discordUserId: initialProfile?.discordUserId || "",
      wakatimeUser: initialProfile?.wakatimeUser || "",
      availability:
        initialProfile?.availability ||
        "Available for high-impact advisory & development",
      socialProof:
        initialProfile?.socialProof ||
        "Trusted by Tier-1 Orgs | $420M+ scale handled",
    };
  }, [initialProfile]);

  // Determine if user has made unsaved edits
  const isDirty = useMemo(() => {
    if (JSON.stringify(socialLinks) !== initialData.linksJson) return true;
    if (githubUsername !== initialData.githubUsername) return true;
    if (discordUserId !== initialData.discordUserId) return true;
    if (wakatimeUser !== initialData.wakatimeUser) return true;
    if (availability !== initialData.availability) return true;
    if (socialProof !== initialData.socialProof) return true;
    return false;
  }, [
    socialLinks,
    githubUsername,
    discordUserId,
    wakatimeUser,
    availability,
    socialProof,
    initialData,
  ]);

  // Reset unsaved changes to initial snapshot
  const handleReset = () => {
    setSocialLinks(JSON.parse(initialData.linksJson));
    setGithubUsername(initialData.githubUsername);
    setDiscordUserId(initialData.discordUserId);
    setWakatimeUser(initialData.wakatimeUser);
    setAvailability(initialData.availability);
    setSocialProof(initialData.socialProof);
    toast.info("Perubahan pengaturan berhasil dibatalkan.");
  };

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
    setSaveStatus("saving");
    const formData = new FormData();
    formData.set("githubUsername", githubUsername);
    formData.set("discordUserId", discordUserId);
    formData.set("wakatimeUser", wakatimeUser);
    formData.set("availability", availability);
    formData.set("socialProof", socialProof);

    startTransition(async () => {
      const res = await saveAllSocialConfigAction(formData, socialLinks);
      if (res.success) {
        setSaveStatus("saved");
        toast.success(sDict.toastSaved);
        router.refresh();
        setTimeout(() => {
          setSaveStatus("idle");
        }, 2200);
      } else {
        setSaveStatus("idle");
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
          </div>
        }
      />

      {/* 2. Top KPI Cards */}
      <SocialStatsCards
        socialLinks={socialLinks}
        githubUsername={githubUsername}
        discordUserId={discordUserId}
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
              onSelectionChange={setHasSocialSelection}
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

      {/* 5. Pure Sticky Bottom Action Floating Bar (Floating Only) */}
      <AdminFloatingBar
        show={!hasSocialSelection}
        status={
          isPending
            ? "saving"
            : saveStatus === "saved"
            ? "saved"
            : isDirty
            ? "changed"
            : "idle"
        }
        message={
          isPending
            ? "Menyimpan pengaturan..."
            : saveStatus === "saved"
            ? "Pengaturan sosial & telemetri tersimpan!"
            : isDirty
            ? "Ada perubahan formulir yang belum disimpan"
            : "Pengaturan Sosial & Telemetri"
        }
        description={
          isDirty
            ? "Tekan Ctrl+S atau klik Simpan untuk memperbarui portofolio"
            : "Seluruh konfigurasi tersinkronisasi"
        }
        isLoading={isPending}
        disabled={isPending}
        saveLabel={sDict.btnSaveAll}
        cancelLabel={isDirty ? "Reset Perubahan" : undefined}
        onSave={handleSaveAll}
        onCancel={isDirty ? handleReset : undefined}
      />
    </div>
  );
}

export default SocialClient;

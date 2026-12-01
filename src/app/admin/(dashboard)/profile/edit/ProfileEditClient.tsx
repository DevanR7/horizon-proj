"use client";

import React, { useState, useTransition, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import { updateProfileAction } from "../actions";
import { Button, toast, LoadingOverlay, TabSwitcher } from "@/components/ui";
import { AdminPageHeader, AdminCard, AdminFloatingBar, AdminBackButton, AdminFormAlert, useAdminFormValidation, FormValidationSchema } from "@/components/admin";
import { ProfileLivePreviewCard } from "./components";
import { parseSocialLinks, SocialLinkItem } from "@/types/social";
import { ProfileData, ProfileTab, getProfileTabs } from "./types";
import { useProfileAvatarUpload } from "./hooks/useProfileAvatarUpload";
import { useLanguage } from "@/context/LanguageContext";
import { ProfileTitleItem, parseProfileTitles, serializeProfileTitles } from "@/lib/profile-titles";
import { stripHtml } from "@/lib/utils";
import {
  ProfileIdentityTab,
  ProfileContactCvTab,
  ProfileExperienceTab,
} from "./components";

// Code-split heavy Canvas/Math ImageCropperModal (548+ lines) on-demand
const ImageCropperModal = dynamic(
  () => import("@/components/ui/ImageCropperModal").then((mod) => mod.ImageCropperModal),
  { ssr: false }
);

interface ProfileFormValues {
  name: string;
  titles: ProfileTitleItem[];
  bio: string;
  email: string;
}

export function ProfileEditClient({ profile }: { profile: ProfileData | null }) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab") as ProfileTab | null;
  const isCreate = !profile || !profile.id;

  const profileTabs = useMemo(() => getProfileTabs(pDict), [pDict]);

  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<ProfileTab>(
    requestedTab && (["IDENTITY", "CONTACT", "EXPERIENCE_HEADER"] as string[]).includes(requestedTab)
      ? requestedTab === ("CONTACT_CV" as any)
        ? "CONTACT"
        : requestedTab
      : "IDENTITY"
  );

  const profileValidationSchema = useMemo<FormValidationSchema<ProfileFormValues>>(() => ({
    name: {
      label: (pDict as any).labelFullName || "Nama Lengkap",
      required: "Nama lengkap profil wajib diisi.",
      tabId: "IDENTITY",
    },
    titles: {
      label: "Gelar / Spesialisasi",
      required: "Minimal satu gelar spesialisasi wajib diisi.",
      custom: (_, all) => (all.titles.length === 0 ? "Minimal 1 spesialisasi harus diisi." : null),
      tabId: "IDENTITY",
    },
    bio: {
      label: (pDict as any).labelBio || "Ringkasan Profil (Bio)",
      custom: (val) => {
        const plain = stripHtml(String(val || "")).trim();
        if (!plain) return "Ringkasan bio wajib diisi.";
        return plain.length < 10 ? "Ringkasan bio minimal terdiri dari 10 karakter." : null;
      },
      tabId: "IDENTITY",
    },
    email: {
      label: (pDict as any).labelEmailOfficial || "Email Resmi",
      required: "Email resmi kontak profil wajib diisi.",
      type: "email",
      tabId: "CONTACT",
    },
  }), [pDict]);

  const { errors, errorList, validate, clearError, clearAllErrors, setFieldError } =
    useAdminFormValidation<ProfileFormValues>(profileValidationSchema, {
      alertTitle: "Profil Belum Lengkap",
      onTabSwitch: (tabId) => setActiveTab(tabId as ProfileTab),
    });

  const [titles, setTitles] = useState<ProfileTitleItem[]>(() =>
    parseProfileTitles(profile?.title)
  );
  const [newTitleInput, setNewTitleInput] = useState("");
  const [newTitleIsHeadline, setNewTitleIsHeadline] = useState(true);

  const handleAddTitle = (titleText?: string, isHeadline: boolean = newTitleIsHeadline) => {
    const val = (titleText || newTitleInput).trim();
    if (!val) return;
    if (titles.some((t) => t.title.toLowerCase() === val.toLowerCase())) {
      toast.info(pDict.toastTitleExists);
      return;
    }
    const newId = String(Date.now());
    const updated = [...titles, { id: newId, title: val, isHeadline }];
    setTitles(updated);
    setPreviewTitle(updated[0]?.title || "");
    if (!titleText) {
      setNewTitleInput("");
    }
  };

  const handleToggleHeadline = (indexToToggle: number) => {
    const updated = titles.map((t, idx) =>
      idx === indexToToggle ? { ...t, isHeadline: !t.isHeadline } : t
    );
    setTitles(updated);
    const item = updated[indexToToggle];
    toast.info(
      item.isHeadline
        ? `"${item.title}" diaktifkan di headline hero.`
        : `"${item.title}" dinonaktifkan dari headline hero.`
    );
  };

  const handleRemoveTitle = (indexToRemove: number) => {
    if (titles.length <= 1) {
      toast.warning(pDict.toastTitleMinOne);
      return;
    }
    const updated = titles.filter((_, i) => i !== indexToRemove);
    setTitles(updated);
    setPreviewTitle(updated[0]?.title || "");
  };

  const handleMoveTitle = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= titles.length) return;
    const copy = [...titles];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;
    setTitles(copy);
    setPreviewTitle(copy[0]?.title || "");
  };

  // Avatar upload & cropping lifecycle hook
  const avatarUpload = useProfileAvatarUpload({ initialAvatarUrl: profile?.avatarUrl });

  // Local state for live preview & fields
  const [previewName, setPreviewName] = useState(profile?.name || "Nama Lengkap");
  const [previewTitle, setPreviewTitle] = useState(
    titles[0]?.title || "Gelar / Spesialisasi Web Developer"
  );
  const [previewBio, setPreviewBio] = useState(
    profile?.bio ||
      "Ceritakan ringkasan profesional, fokus keahlian, dan filosofi pengembangan Anda di sini."
  );

  // Tab 2: Contact & CV state
  const [cvUrl, setCvUrl] = useState(profile?.cvUrl || "");
  const [showManualCvUrl, setShowManualCvUrl] = useState(false);
  const [email, setEmail] = useState(profile?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [location, setLocation] = useState(profile?.location || "");

  // Tab 3: Social & Security state
  const [githubUrl, setGithubUrl] = useState(profile?.githubUrl || "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedinUrl || "");
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(() =>
    parseSocialLinks(profile?.socialLinks, {
      githubUrl: profile?.githubUrl,
      githubUsername: profile?.githubUsername,
      linkedinUrl: profile?.linkedinUrl,
    })
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isValid = validate({
      name: previewName,
      titles,
      bio: previewBio,
      email,
    });
    if (!isValid) return;

    const formData = new FormData(e.currentTarget);
    formData.set("name", previewName.trim());
    formData.set("title", serializeProfileTitles(titles));
    formData.set("bio", previewBio.trim());
    formData.set("email", email.trim());
    formData.set("phone", phone.trim());
    formData.set("location", location.trim());
    formData.set("cvUrl", cvUrl.trim());
    formData.set("avatarUrl", avatarUpload.avatarUrl);
    formData.set("socialLinks", JSON.stringify(socialLinks));

    startTransition(async () => {
      const res = await updateProfileAction(formData);
      if (res.success) {
        toast.success(pDict.toastSaveSuccess);
        router.push("/admin/profile");
      } else {
        const errorMsg = res.error || pDict.toastSaveFailed;
        toast.error(errorMsg);

        // If error relates to identity, switch to IDENTITY tab and set field error
        if (
          errorMsg.toLowerCase().includes("nama") ||
          errorMsg.toLowerCase().includes("gelar") ||
          errorMsg.toLowerCase().includes("posisi") ||
          errorMsg.toLowerCase().includes("bio")
        ) {
          setActiveTab("IDENTITY");
          setFieldError("titles", errorMsg, "Gelar / Spesialisasi");
        } else if (errorMsg.toLowerCase().includes("email")) {
          setActiveTab("CONTACT");
          setFieldError("email", errorMsg, "Email Resmi");
        }
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 font-sans pb-40">
      {/* Fullscreen Action Loading Overlay for Save & Upload */}
      <LoadingOverlay
        isVisible={isPending}
        fullScreen
        message={isCreate ? pDict.overlayCreating : pDict.overlaySaving}
        description={
          isCreate
            ? pDict.overlayCreatingDesc
            : pDict.overlaySavingDesc
        }
      />
      <LoadingOverlay
        isVisible={avatarUpload.isUploading}
        fullScreen
        message={pDict.overlayUploadingAvatar}
        description={pDict.overlayUploadingAvatarDesc}
      />

      {/* Header with Back Navigation */}
      <AdminPageHeader
        category={pDict.category}
        badgeText={isCreate ? pDict.headerBadgeCreate : pDict.headerBadgeEdit}
        title={isCreate ? pDict.headerTitleCreate : pDict.headerTitleEdit}
        subtitle={
          isCreate
            ? pDict.headerSubtitleCreate
            : pDict.headerSubtitleEdit
        }
        actions={
          <div className="flex items-center gap-2.5">
            <AdminBackButton
              href="/admin/profile"
              label={pDict.btnBackToOverview}
              variant="button"
            />
            {!isCreate && (
              <Link href="/about" target="_blank">
                <Button variant="ghost" size="sm" leftIcon={<Eye className="w-4 h-4" />}>
                  {pDict.btnPublicPreview}
                </Button>
              </Link>
            )}
          </div>
        }
      />

      <div className="rounded-xl border border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/80 dark:bg-[#141418] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-300">
        <span>
          Halaman ini khusus mengatur <strong className="text-zinc-900 dark:text-white">Profil Publik Portofolio (CRM)</strong> yang tampil di web publik.
        </span>
        <Link
          href="/admin/profile"
          className="font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline shrink-0"
        >
          Ubah Foto / Akun Login Admin →
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Container (Left Column - 8 Cols) */}
        <div className="lg:col-span-8">
          <AdminCard className="relative overflow-hidden p-0 border border-zinc-200/90 dark:border-[#27272a] shadow-sm">
            <form onSubmit={handleSubmit} noValidate id="profile-form" className="flex flex-col">
              {/* Card Navigation Header */}
              <div className="p-3.5 sm:p-4.5 border-b border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121216]/50 flex items-center justify-between gap-3 max-w-full min-w-0">
                <div className="max-w-full min-w-0 flex-1 py-0.5">
                  <TabSwitcher<ProfileTab>
                    tabs={profileTabs}
                    activeTab={activeTab}
                    onChange={setActiveTab}
                    size="sm"
                  />
                </div>
              </div>

              {/* Alert Banner for incomplete profile fields */}
              <div className="px-5 sm:px-6 pt-5">
                <AdminFormAlert
                  errors={errorList}
                  onDismiss={clearAllErrors}
                  title="Data Profil Belum Lengkap"
                  description="Silakan lengkapi kolom berikut sebelum menyimpan perubahan profil:"
                  onFieldClick={(_, tabId) => tabId && setActiveTab(tabId as ProfileTab)}
                />
              </div>

              {/* Form Body - Keep all tabs mounted so inputs and formData are never lost when switching tabs */}
              <div className="p-5 sm:p-6 flex flex-col gap-6 text-xs">
                <div className={activeTab === "IDENTITY" ? "block" : "hidden"}>
                  <ProfileIdentityTab
                    avatarUpload={avatarUpload}
                    profile={profile}
                    previewName={previewName}
                    setPreviewName={setPreviewName}
                    titles={titles}
                    setTitles={setTitles}
                    newTitleInput={newTitleInput}
                    setNewTitleInput={setNewTitleInput}
                    newTitleIsHeadline={newTitleIsHeadline}
                    setNewTitleIsHeadline={setNewTitleIsHeadline}
                    handleAddTitle={handleAddTitle}
                    handleToggleHeadline={handleToggleHeadline}
                    handleRemoveTitle={handleRemoveTitle}
                    handleMoveTitle={handleMoveTitle}
                    setPreviewTitle={setPreviewTitle}
                    previewBio={previewBio}
                    setPreviewBio={setPreviewBio}
                    onNextTab={() => setActiveTab("CONTACT")}
                  />
                </div>

                <div className={activeTab === "CONTACT" ? "block" : "hidden"}>
                  <ProfileContactCvTab
                    email={email}
                    setEmail={setEmail}
                    phone={phone}
                    setPhone={setPhone}
                    location={location}
                    setLocation={setLocation}
                    profile={profile}
                    onPrevTab={() => setActiveTab("IDENTITY")}
                    onNextTab={() => setActiveTab("EXPERIENCE_HEADER")}
                  />
                </div>

                <div className={activeTab === "EXPERIENCE_HEADER" ? "block" : "hidden"}>
                  <ProfileExperienceTab profile={profile} />
                </div>
              </div>
            </form>
          </AdminCard>
        </div>

        {/* Sticky Live Preview Card (Right Column - 4 Cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-6 flex flex-col gap-4">
          <ProfileLivePreviewCard
            previewAvatar={avatarUpload.previewAvatar}
            previewName={previewName}
            titles={titles}
            previewBio={previewBio}
            email={email}
            phone={phone}
            location={location}
            cvUrl={cvUrl}
            githubUrl={githubUrl}
            linkedinUrl={linkedinUrl}
            socialLinks={socialLinks}
          />
        </div>
      </div>

      {/* Floating Bottom Bar */}
      <AdminFloatingBar
        form="profile-form"
        isLoading={isPending}
        saveLabel={isCreate ? pDict.btnSaveProfileCreate : pDict.btnSaveProfileEdit}
        cancelLabel={pDict.btnCancelEdit}
        onCancel={() => router.push("/admin/profile")}
      />

      {/* Lazy-loaded Image Cropper Modal */}
      {avatarUpload.isCropperOpen && (
        <ImageCropperModal
          isOpen={avatarUpload.isCropperOpen}
          imageSrc={avatarUpload.cropperImageSrc}
          onClose={() => {
            avatarUpload.setIsCropperOpen(false);
            avatarUpload.selectedFileRef.current = null;
          }}
          onCropComplete={avatarUpload.handleCropComplete}
          onUseOriginal={
            avatarUpload.selectedFileRef.current ? avatarUpload.handleUseOriginal : undefined
          }
          cropShape="portrait"
        />
      )}
    </div>
  );
}
export default ProfileEditClient;

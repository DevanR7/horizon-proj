"use client";

import React, { useState } from "react";
import { User, FileText, BookOpen, Quote, ArrowRight } from "lucide-react";
import { Button, Input, RichTextEditor } from "@/components/ui";
import { ProfileAvatarUpload } from "./ProfileAvatarUpload";
import { ProfileTitlesManager } from "./ProfileTitlesManager";
import { ProfileData } from "../types";
import { useProfileAvatarUpload } from "../hooks/useProfileAvatarUpload";
import { ProfileTitleItem } from "@/lib/profile-titles";
import { useLanguage } from "@/context/LanguageContext";
import { useSmartTranslate } from "@/app/admin/(dashboard)/pillars-process/hooks/useSmartTranslate";
import { FieldTranslateButton } from "@/app/admin/(dashboard)/pillars-process/components/FieldTranslateButton";
import { InlineAITranslateAssist } from "@/components/admin";

interface ProfileIdentityTabProps {
  avatarUpload: ReturnType<typeof useProfileAvatarUpload>;
  profile: ProfileData | null;
  previewName: string;
  setPreviewName: (val: string) => void;
  titles: ProfileTitleItem[];
  setTitles: React.Dispatch<React.SetStateAction<ProfileTitleItem[]>>;
  newTitleInput: string;
  setNewTitleInput: (val: string) => void;
  newTitleIsHeadline: boolean;
  setNewTitleIsHeadline: (val: boolean) => void;
  handleAddTitle: (titleText?: string, isHeadline?: boolean) => void;
  handleToggleHeadline: (index: number) => void;
  handleRemoveTitle: (index: number) => void;
  handleMoveTitle: (index: number, direction: "up" | "down") => void;
  setPreviewTitle: (val: string) => void;
  previewBio: string;
  setPreviewBio: (val: string) => void;
  onNextTab: () => void;
}

export function ProfileIdentityTab({
  avatarUpload,
  profile,
  previewName,
  setPreviewName,
  titles,
  setTitles,
  newTitleInput,
  setNewTitleInput,
  newTitleIsHeadline,
  setNewTitleIsHeadline,
  handleAddTitle,
  handleToggleHeadline,
  handleRemoveTitle,
  handleMoveTitle,
  setPreviewTitle,
  previewBio,
  setPreviewBio,
  onNextTab,
}: ProfileIdentityTabProps) {
  const { t, language } = useLanguage();
  const pDict = t.admin.profile;

  // Local state for translating fields
  const [heroDesc, setHeroDesc] = useState(profile?.heroDesc || "");
  const [ethosEn, setEthosEn] = useState(profile?.ethosQuote || "");
  const [ethosId, setEthosId] = useState(profile?.ethosQuoteId || "");

  const {
    activeTranslatingField,
    translateSingleField,
    debouncedTranslateField,
  } = useSmartTranslate();

  const {
    avatarUrl,
    previewAvatar,
    isUploading,
    hasAvatarChanges,
    showManualUrl,
    setShowManualUrl,
    fileInputRef,
    handleFileChange,
    handleOpenCropperCurrent,
    setAvatarUrl,
    setPreviewAvatar,
    handleRemoveAvatar,
    handleResetToInitial,
  } = avatarUpload;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in-50 duration-200 font-sans">
      {/* 1. Foto Profil (Avatar / Hero Cutout Upload Section) */}
      <ProfileAvatarUpload
        avatarUrl={avatarUrl}
        previewAvatar={previewAvatar}
        isUploading={isUploading}
        hasAvatarChanges={hasAvatarChanges}
        showManualUrl={showManualUrl}
        setShowManualUrl={setShowManualUrl}
        fileInputRef={fileInputRef}
        handleFileSelect={handleFileChange}
        handleOpenCropperCurrent={handleOpenCropperCurrent}
        setAvatarUrl={setAvatarUrl}
        setPreviewAvatar={setPreviewAvatar}
        handleRemoveAvatar={handleRemoveAvatar}
        handleResetToInitial={handleResetToInitial}
      />

      {/* 2. Name Input */}
      <div>
        <Input
          label={pDict.labelFullName}
          name="name"
          leftIcon={<User className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
          required
          value={previewName}
          onChange={(e) => setPreviewName(e.target.value)}
          placeholder="Devan Ramiro Putra, Tjen"
          helperText={pDict.helperFullName}
        />
      </div>

      {/* 3. Multi-Title / Rotating Headlines Manager */}
      <ProfileTitlesManager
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
      />

      {/* 4. Hero Elevator Pitch with Rich Text Alignment & AI Assistant */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {pDict.labelHeroElevator}
          </label>
          <InlineAITranslateAssist
            value={heroDesc}
            onApply={setHeroDesc}
            fieldType="subheading"
          />
        </div>
        <RichTextEditor
          name="heroDesc"
          leftIcon={<FileText className="w-4 h-4 text-zinc-500" />}
          value={heroDesc}
          onChange={setHeroDesc}
          minHeight={96}
          maxHeight={260}
          expandTitle={pDict.labelHeroElevator}
          placeholder={pDict.placeholderHeroElevator}
          helperText={`${pDict.helperHeroElevator} Atur perataan teks (Center / Justify / Left / Right) langsung dari toolbar editor.`}
        />
      </div>

      {/* 5. Architectural Ethos Quote Section (Bilingual Real-Time Sync) */}
      <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200/90 dark:border-[#27272a] flex flex-col gap-4.5 font-sans">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80 dark:border-[#27272a]/60">
          <div className="flex items-center gap-2">
            <Quote className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <span className="font-bold text-zinc-900 dark:text-white text-xs uppercase tracking-wider font-geist">
              {pDict.ethosSectionTitle}
            </span>
          </div>
          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6] font-semibold border border-[#800020]/20 flex items-center gap-1">
            <Quote className="w-3 h-3" />
            <span>{pDict.ethosBadge}</span>
          </span>
        </div>

        {/* English Ethos */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {pDict.labelEthosEn}
            </label>
            <FieldTranslateButton
              sourceLang="en"
              isLoading={activeTranslatingField === "ethosEn"}
              onClick={() =>
                translateSingleField("ethosEn", ethosEn, "en", setEthosId, "quote")
              }
            />
          </div>
          <RichTextEditor
            name="ethosQuote"
            value={ethosEn}
            minHeight={108}
            maxHeight={280}
            expandTitle={pDict.labelEthosEn}
            onChange={(val) => {
              setEthosEn(val);
              debouncedTranslateField("ethosEn", val, "en", setEthosId, "quote");
            }}
            placeholder="Focus is on blending *structured systems analysis*, *intuitive creative design*, and _data-driven growth strategy_ to build resilient, high-impact digital products."
            helperText={`${pDict.helperEthosEn} Konfigurasi perataan (Center / Justify) dari toolbar otomatis diikuti di web publik.`}
          />
        </div>

        {/* Indonesian Ethos */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {pDict.labelEthosId}
            </label>
            <FieldTranslateButton
              sourceLang="id"
              isLoading={activeTranslatingField === "ethosId"}
              onClick={() =>
                translateSingleField("ethosId", ethosId, "id", setEthosEn, "quote")
              }
            />
          </div>
          <RichTextEditor
            name="ethosQuoteId"
            value={ethosId}
            minHeight={108}
            maxHeight={280}
            expandTitle={pDict.labelEthosId}
            onChange={(val) => {
              setEthosId(val);
              debouncedTranslateField("ethosId", val, "id", setEthosEn, "quote");
            }}
            placeholder="Fokus utama adalah memadukan *analisis sistem terstruktur*, *desain antarmuka intuitif*, dan _strategi pertumbuhan berbasis data_ untuk menciptakan produk yang kokoh dan berdampak nyata."
            helperText={`${pDict.helperEthosId} Mendukung Center, Justify, Left, dan Right alignment.`}
          />
        </div>
      </div>

      {/* 6. Bio with Rich Text Alignment & Inline AI Translation Assist */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
            {pDict.labelFullBio} <span className="text-rose-500">*</span>
          </label>
          <InlineAITranslateAssist
            value={previewBio}
            onApply={setPreviewBio}
            fieldType="description"
          />
        </div>
        <RichTextEditor
          name="bio"
          leftIcon={<BookOpen className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
          required
          minHeight={160}
          maxHeight={420}
          expandTitle={pDict.labelFullBio}
          value={previewBio}
          onChange={setPreviewBio}
          placeholder={pDict.placeholderFullBio}
          helperText={`${pDict.helperFullBio} Gunakan tombol perataan di toolbar untuk mengatur rata tengah atau justify pada halaman About.`}
        />
      </div>

      {/* Tab 1 Actions */}
      <div className="pt-4 border-t border-zinc-200/90 dark:border-[#27272a] flex items-center justify-end">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={onNextTab}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          {language === "en" ? "Next: Contact & Location" : "Lanjut: Kontak & Lokasi"}
        </Button>
      </div>
    </div>
  );
}

export default ProfileIdentityTab;

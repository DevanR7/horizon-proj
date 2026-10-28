"use client";

import React, { useState } from "react";
import { User, FileText, BookOpen, Quote, ArrowRight, Sparkles } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui";
import { ProfileAvatarUpload } from "./ProfileAvatarUpload";
import { ProfileTitlesManager } from "./ProfileTitlesManager";
import { ProfileData } from "../types";
import { useProfileAvatarUpload } from "../hooks/useProfileAvatarUpload";
import { useLanguage } from "@/context/LanguageContext";
import { useSmartTranslate } from "@/app/admin/(dashboard)/pillars-process/hooks/useSmartTranslate";
import { FieldTranslateButton } from "@/app/admin/(dashboard)/pillars-process/components/FieldTranslateButton";
import { InlineAITranslateAssist } from "@/components/admin";

interface ProfileIdentityTabProps {
  avatarUpload: ReturnType<typeof useProfileAvatarUpload>;
  profile: ProfileData | null;
  previewName: string;
  setPreviewName: (val: string) => void;
  titles: string[];
  setTitles: React.Dispatch<React.SetStateAction<string[]>>;
  newTitleInput: string;
  setNewTitleInput: (val: string) => void;
  handleAddTitle: () => void;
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
  handleAddTitle,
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
    showManualUrl,
    setShowManualUrl,
    fileInputRef,
    handleFileChange,
    handleOpenCropperCurrent,
    setAvatarUrl,
    setPreviewAvatar,
    handleRemoveAvatar,
  } = avatarUpload;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in-50 duration-200 font-sans">
      {/* 1. Foto Profil (Avatar / Hero Cutout Upload Section) */}
      <ProfileAvatarUpload
        avatarUrl={avatarUrl}
        previewAvatar={previewAvatar}
        isUploading={isUploading}
        showManualUrl={showManualUrl}
        setShowManualUrl={setShowManualUrl}
        fileInputRef={fileInputRef}
        handleFileSelect={handleFileChange}
        handleOpenCropperCurrent={handleOpenCropperCurrent}
        setAvatarUrl={setAvatarUrl}
        setPreviewAvatar={setPreviewAvatar}
        handleRemoveAvatar={handleRemoveAvatar}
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
        handleAddTitle={handleAddTitle}
        handleRemoveTitle={handleRemoveTitle}
        handleMoveTitle={handleMoveTitle}
        setPreviewTitle={setPreviewTitle}
      />

      {/* 4. Hero Elevator Pitch with AI Assistant */}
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
        <Input
          name="heroDesc"
          leftIcon={<FileText className="w-4 h-4 text-zinc-500" />}
          value={heroDesc}
          onChange={(e) => setHeroDesc(e.target.value)}
          placeholder={pDict.placeholderHeroElevator}
          helperText={pDict.helperHeroElevator}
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
            <Sparkles className="w-3 h-3" />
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
          <Textarea
            name="ethosQuote"
            rows={3}
            value={ethosEn}
            onChange={(e) => {
              const val = e.target.value;
              setEthosEn(val);
              debouncedTranslateField("ethosEn", val, "en", setEthosId, "quote");
            }}
            placeholder="Focus is on blending *structured systems analysis*, *intuitive creative design*, and _data-driven growth strategy_ to build resilient, high-impact digital products."
            helperText={pDict.helperEthosEn}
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
          <Textarea
            name="ethosQuoteId"
            rows={3}
            value={ethosId}
            onChange={(e) => {
              const val = e.target.value;
              setEthosId(val);
              debouncedTranslateField("ethosId", val, "id", setEthosEn, "quote");
            }}
            placeholder="Fokus utama adalah memadukan *analisis sistem terstruktur*, *desain antarmuka intuitif*, dan _strategi pertumbuhan berbasis data_ untuk menciptakan produk yang kokoh dan berdampak nyata."
            helperText={pDict.helperEthosId}
          />
        </div>
      </div>

      {/* 6. Bio with Inline AI Translation Assist */}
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
        <Textarea
          name="bio"
          leftIcon={<BookOpen className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
          required
          rows={5}
          value={previewBio}
          onChange={(e) => setPreviewBio(e.target.value)}
          placeholder={pDict.placeholderFullBio}
          helperText={pDict.helperFullBio}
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

"use client";

import React from "react";
import { Camera, UploadCloud, Crop, Trash2, User, Info, Link2, RotateCcw } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileAvatarUploadProps {
  avatarUrl: string;
  previewAvatar: string;
  isUploading: boolean;
  hasAvatarChanges?: boolean;
  showManualUrl: boolean;
  setShowManualUrl: (val: boolean) => void;
  setAvatarUrl: (val: string) => void;
  setPreviewAvatar: (val: string) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handleFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleOpenCropperCurrent: () => void;
  handleRemoveAvatar: () => void;
  handleResetToInitial?: () => void;
}

export function ProfileAvatarUpload({
  avatarUrl,
  previewAvatar,
  isUploading,
  hasAvatarChanges = false,
  showManualUrl,
  setShowManualUrl,
  setAvatarUrl,
  setPreviewAvatar,
  fileInputRef,
  handleFileSelect,
  handleOpenCropperCurrent,
  handleRemoveAvatar,
  handleResetToInitial,
}: ProfileAvatarUploadProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200/90 dark:border-[#27272a] flex flex-col gap-5 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200/80 dark:border-[#27272a]/60">
        <div className="flex items-center gap-2.5">
          <Camera className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
          <span className="font-bold text-zinc-900 dark:text-white uppercase tracking-wider text-xs font-geist">
            {pDict.avatarSectionTitle}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowManualUrl(!showManualUrl)}
          className="text-xs text-sky-600 dark:text-sky-400 hover:underline font-semibold cursor-pointer"
        >
          {showManualUrl ? pDict.avatarCloseManualUrl : pDict.avatarToggleManualUrl}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        {/* Cutout Frame */}
        <div className="shrink-0 flex flex-col items-center gap-2">
          <div className="w-32 h-40 sm:w-36 sm:h-44 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-sky-500/30 dark:border-sky-400/25 p-2 flex items-end justify-center overflow-hidden shadow-md relative group">
            {previewAvatar ? (
              <img
                src={previewAvatar}
                alt="Hero Cutout Preview"
                className="max-h-full max-w-full object-contain filter drop-shadow-md transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600">
                <User className="w-10 h-10 opacity-30" />
                <span className="text-[10px] font-sans mt-1 opacity-60">{pDict.avatarNoPhoto}</span>
              </div>
            )}
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[9px] font-geist font-bold text-sky-400 border border-sky-500/40">
              {pDict.avatarCutoutBadge}
            </span>
          </div>
          <span className="text-[11px] text-zinc-400 font-sans">{pDict.avatarPhotoPreview}</span>
        </div>

        {/* Upload & Crop Controls */}
        <div className="flex flex-col gap-4 flex-1 w-full text-center sm:text-left">
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            {/* Primary Action Button */}
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isUploading}
              onClick={() => fileInputRef.current?.click()}
              leftIcon={<UploadCloud className="w-4 h-4" />}
            >
              {isUploading
                ? pDict.btnUploading
                : previewAvatar
                ? pDict.btnChangePhoto
                : pDict.btnSelectUploadPhoto}
            </Button>

            {/* Adjust Crop Button (if photo exists) */}
            {previewAvatar && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isUploading}
                onClick={handleOpenCropperCurrent}
                leftIcon={<Crop className="w-3.5 h-3.5 text-zinc-400" />}
              >
                {pDict.btnAdjustCrop}
              </Button>
            )}

            {/* Remove Button (if photo exists) */}
            {previewAvatar && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={handleRemoveAvatar}
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              >
                {pDict.btnDeletePhoto}
              </Button>
            )}

            {/* Reset to initial saved DB avatar if modified */}
            {hasAvatarChanges && handleResetToInitial && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isUploading}
                onClick={handleResetToInitial}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                className="text-zinc-600 dark:text-zinc-300"
              >
                Reset ke Foto Awal
              </Button>
            )}
          </div>

          {/* Simple Guidance Text */}
          <div className="p-3.5 rounded-xl bg-zinc-100/80 dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed text-left space-y-1">
            <p className="flex items-center gap-1.5 font-bold text-[#800020] dark:text-[#ffb2b6] text-[11px] uppercase tracking-wider">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{pDict.cropGuidanceTitle}</span>
            </p>
            <p className="text-zinc-500 dark:text-[#a1a1aa] text-[11px]">
              {pDict.cropGuidanceDesc}
            </p>
          </div>

          {/* Optional External URL Field */}
          {showManualUrl && (
            <div className="pt-3 border-t border-zinc-200/80 dark:border-[#27272a]/60">
              <Input
                label={pDict.labelExternalUrl}
                type="url"
                leftIcon={<Link2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  setPreviewAvatar(e.target.value);
                }}
                placeholder="https://example.com/standing-portrait.png"
                helperText={pDict.helperExternalUrl}
              />
            </div>
          )}

          <input type="hidden" name="avatarUrl" value={avatarUrl} />
        </div>
      </div>
    </div>
  );
}

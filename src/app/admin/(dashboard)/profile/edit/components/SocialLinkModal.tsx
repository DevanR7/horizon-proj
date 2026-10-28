"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Link as LinkIcon, Check } from "lucide-react";
import {
  SocialLinkItem,
  SOCIAL_PLATFORM_PRESETS,
  detectSocialPlatform,
  extractUsernameFromUrl,
} from "@/types/social";
import { Button, Input, Modal, SocialIcon, toast } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { AdminFormAlert, useAdminFormValidation, FormValidationSchema } from "@/components/admin";

export interface SocialLinkSaveData {
  platform: string;
  label: string;
  url: string;
  username?: string;
  icon?: string;
  isEnabled: boolean;
}

interface SocialLinkFormValues {
  url: string;
  label: string;
}

interface SocialLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: SocialLinkItem | null;
  initialPresetKey?: string;
  onSave: (data: SocialLinkSaveData) => void;
}

export function SocialLinkModal({
  isOpen,
  onClose,
  editingItem,
  initialPresetKey = "github",
  onSave,
}: SocialLinkModalProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  const [selectedPlatform, setSelectedPlatform] = useState(initialPresetKey);
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [selectedIcon, setSelectedIcon] = useState(initialPresetKey);
  const [isEnabled, setIsEnabled] = useState(true);

  const socialValidationSchema = useMemo<FormValidationSchema<SocialLinkFormValues>>(() => ({
    url: {
      label: pDict.labelSocialUrl || "Tautan URL Media Sosial",
      required: "Tautan URL media sosial wajib diisi.",
      type: "url",
      elementId: "social-url-input",
    },
    label: {
      label: pDict.labelSocialName || "Nama / Label Kanal",
      required: "Label kanal sosial wajib diisi.",
      elementId: "social-label-input",
    },
  }), [pDict]);

  const { errors, errorList, validate, clearError, clearAllErrors } =
    useAdminFormValidation<SocialLinkFormValues>(socialValidationSchema, {
      alertTitle: "Data Tautan Belum Lengkap",
    });

  // Sync state when modal opens or editingItem changes
  useEffect(() => {
    if (editingItem) {
      setSelectedPlatform(editingItem.platform);
      setLabel(editingItem.label);
      setUrl(editingItem.url);
      setUsername(editingItem.username || "");
      setSelectedIcon(editingItem.icon || editingItem.platform);
      setIsEnabled(editingItem.isEnabled);
    } else {
      const preset =
        SOCIAL_PLATFORM_PRESETS.find((p) => p.key === initialPresetKey) ||
        SOCIAL_PLATFORM_PRESETS[0];
      setSelectedPlatform(preset.key);
      setLabel(preset.defaultLabel);
      setUrl(preset.urlPrefix || "");
      setUsername("");
      setSelectedIcon(preset.defaultIcon);
      setIsEnabled(true);
    }
    clearAllErrors();
  }, [editingItem, initialPresetKey, isOpen]);

  // When user selects a platform preset
  const handleSelectPlatform = (key: string) => {
    const preset = SOCIAL_PLATFORM_PRESETS.find((p) => p.key === key);
    if (!preset) return;

    setSelectedPlatform(preset.key);
    setSelectedIcon(preset.defaultIcon);

    // If current label was default or empty, replace with preset default
    if (!label || SOCIAL_PLATFORM_PRESETS.some((p) => p.defaultLabel === label)) {
      setLabel(preset.defaultLabel);
      clearError("label");
    }

    // If url is empty or was from another preset prefix
    if (!url || SOCIAL_PLATFORM_PRESETS.some((p) => p.urlPrefix && url === p.urlPrefix)) {
      setUrl(preset.urlPrefix || "");
      clearError("url");
    }
  };

  // When user types or pastes URL, auto-detect platform & extract username
  const handleUrlChange = (newUrl: string) => {
    setUrl(newUrl);
    clearError("url");

    if (newUrl.length > 8 && !editingItem) {
      const detected = detectSocialPlatform(newUrl);
      if (detected.platform !== "custom" && detected.platform !== selectedPlatform) {
        setSelectedPlatform(detected.platform);
        setSelectedIcon(detected.icon);
        if (!label || SOCIAL_PLATFORM_PRESETS.some((p) => p.defaultLabel === label)) {
          setLabel(detected.label);
          clearError("label");
        }
      }
      if (detected.username && !username) {
        setUsername(detected.username);
      }
    } else if (newUrl && !username) {
      const extracted = extractUsernameFromUrl(newUrl);
      if (extracted) setUsername(extracted);
    }
  };

  const handleSave = () => {
    const trimmedUrl = url.trim();
    const finalLabel = label.trim() || selectedPlatform;

    const isValid = validate({ url: trimmedUrl, label: finalLabel });
    if (!isValid) return;

    const finalUsername = username.trim() || extractUsernameFromUrl(trimmedUrl);

    onSave({
      platform: selectedPlatform,
      label: finalLabel,
      url: trimmedUrl,
      username: finalUsername,
      icon: selectedIcon,
      isEnabled,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <SocialIcon platform={selectedIcon} className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-white">
              {editingItem ? pDict.modalTitleEdit : pDict.modalTitleAdd}
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-normal">
              {pDict.socialManagerDesc}
            </p>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4 font-sans text-xs">
        {/* Modular Alert Banner for Incomplete Social Link */}
        <AdminFormAlert
          errors={errorList}
          onDismiss={clearAllErrors}
          compact
          title="Tautan Belum Lengkap"
          description="Silakan periksa dan lengkapi kolom berikut sebelum menyimpan tautan:"
        />

        {/* Platform Preset Picker Grid */}
        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-zinc-900 dark:text-zinc-200 text-xs">
            {pDict.labelChoosePlatform}
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/40">
            {SOCIAL_PLATFORM_PRESETS.map((preset) => {
              const isSelected = selectedPlatform === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handleSelectPlatform(preset.key)}
                  className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all text-xs cursor-pointer ${
                    isSelected
                      ? "bg-purple-600/15 border-purple-500 text-purple-700 dark:text-purple-300 font-semibold shadow-xs"
                      : "bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <SocialIcon platform={preset.defaultIcon} className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{preset.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* URL Input */}
        <Input
          id="social-url-input"
          type="url"
          label={pDict.labelSocialUrl}
          placeholder={
            SOCIAL_PLATFORM_PRESETS.find((p) => p.key === selectedPlatform)?.urlPlaceholder ||
            "https://..."
          }
          value={url}
          onChange={(e) => handleUrlChange(e.target.value)}
          error={errors.url}
          required
          leftIcon={<LinkIcon className="w-4 h-4 text-zinc-500" />}
          helperText={pDict.helperSocialUrl}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Display Label */}
          <Input
            id="social-label-input"
            type="text"
            label={pDict.labelSocialName}
            placeholder={pDict.placeholderSocialName}
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              clearError("label");
            }}
            error={errors.label}
            required
            helperText={pDict.socialManagerDesc}
          />

          {/* Username / Handle */}
          <Input
            type="text"
            label={pDict.labelUsernameHandle}
            placeholder={pDict.placeholderUsername}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            helperText={pDict.helperUsername}
          />
        </div>

        {/* Visibility Switch */}
        <div className="p-3 rounded-xl bg-zinc-100/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-semibold text-zinc-900 dark:text-white text-xs">
              {pDict.labelStatusDisplay}
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {pDict.toggleActiveDisplay}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsEnabled(!isEnabled)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
              isEnabled ? "bg-purple-600 justify-end" : "bg-zinc-300 dark:bg-zinc-700 justify-start"
            }`}
            aria-label="Toggle visibilitas tautan"
          >
            <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
          </button>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {pDict.btnCancel}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSave}
            leftIcon={<Check className="w-3.5 h-3.5" />}
          >
            {editingItem ? pDict.btnSaveSocial : pDict.btnAddSocial}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

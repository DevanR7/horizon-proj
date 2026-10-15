"use client";

import React, { useState, useEffect } from "react";
import { Link as LinkIcon, Check, Sparkles, Globe } from "lucide-react";
import {
  SocialLinkItem,
  SOCIAL_PLATFORM_PRESETS,
  detectSocialPlatform,
  extractUsernameFromUrl,
} from "@/types/social";
import { Button, Input, Modal, SocialIcon, toast } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

export interface SocialLinkSaveData {
  platform: string;
  label: string;
  url: string;
  username?: string;
  icon?: string;
  isEnabled: boolean;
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
  const sDict = t.admin.social;
  const pDict = t.admin.profile;

  const [selectedPlatform, setSelectedPlatform] = useState(initialPresetKey);
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [selectedIcon, setSelectedIcon] = useState(initialPresetKey);
  const [isEnabled, setIsEnabled] = useState(true);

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
    }

    // If url is empty or was from another preset prefix
    if (!url || SOCIAL_PLATFORM_PRESETS.some((p) => p.urlPrefix && url === p.urlPrefix)) {
      setUrl(preset.urlPrefix || "");
    }
  };

  // When user types or pastes URL, auto-detect platform & extract username
  const handleUrlChange = (newUrl: string) => {
    setUrl(newUrl);

    if (newUrl.length > 8 && !editingItem) {
      const detected = detectSocialPlatform(newUrl);
      if (detected.platform !== "custom" && detected.platform !== selectedPlatform) {
        setSelectedPlatform(detected.platform);
        setSelectedIcon(detected.icon);
        if (!label || SOCIAL_PLATFORM_PRESETS.some((p) => p.defaultLabel === label)) {
          setLabel(detected.label);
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
    if (!trimmedUrl) {
      toast.warning(pDict.helperSocialUrl);
      return;
    }

    const finalLabel = label.trim() || selectedPlatform;
    const finalUsername = username.trim() || extractUsernameFromUrl(trimmedUrl);

    onSave({
      platform: selectedPlatform,
      label: finalLabel,
      url: trimmedUrl,
      username: finalUsername || undefined,
      icon: selectedIcon,
      isEnabled,
    });

    onClose();
  };

  const activePreset =
    SOCIAL_PLATFORM_PRESETS.find((p) => p.key === selectedPlatform) ||
    SOCIAL_PLATFORM_PRESETS[0];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? sDict.modalEditTitle : sDict.modalAddTitle}
      maxWidth="md"
    >
      <div className="flex flex-col gap-5 pt-1 font-sans">
        {/* 1. Platform Preset Grid */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {pDict.labelChoosePlatform}
          </label>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1.5 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121215]">
            {SOCIAL_PLATFORM_PRESETS.map((preset) => {
              const isSelected = selectedPlatform === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handleSelectPlatform(preset.key)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-[#800020] text-white shadow-xs"
                      : "bg-white dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#27272a] text-zinc-700 dark:text-zinc-300 hover:border-[#800020]/40"
                  }`}
                >
                  <SocialIcon platform={preset.key} className="w-3.5 h-3.5" />
                  <span>{preset.name}</span>
                  {isSelected && <Check className="w-3 h-3 ml-0.5" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Platform Form Inputs */}
        <div className="flex flex-col gap-4">
          <Input
            type="text"
            label={pDict.labelSocialName}
            placeholder={pDict.placeholderSocialName}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            helperText="Label yang tampil saat pengunjung hover tautan ini."
          />

          <Input
            type="url"
            label={pDict.labelSocialUrl}
            placeholder={activePreset.urlPlaceholder}
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            helperText={pDict.helperSocialUrl}
            leftIcon={<LinkIcon className="w-4 h-4 text-zinc-400" />}
          />

          <Input
            type="text"
            label={pDict.labelUsernameHandle}
            placeholder={pDict.placeholderUsername}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            helperText={pDict.helperUsername}
          />

          {/* Visibility Switch */}
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                {pDict.labelStatusDisplay}
              </span>
              <span className="text-[11px] text-zinc-500 dark:text-[#a1a1aa]">
                {isEnabled ? pDict.toggleActiveDisplay : pDict.toggleHiddenDisplay}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsEnabled(!isEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-hidden ${
                isEnabled ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isEnabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* 3. Live Preview Pill */}
        <div className="p-3 rounded-xl bg-zinc-100/70 dark:bg-[#121215] border border-dashed border-zinc-200 dark:border-[#27272a] flex items-center justify-between gap-2">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
            Preview Badge:
          </span>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1c1c20] border border-zinc-200 dark:border-white/10 text-xs font-medium text-zinc-900 dark:text-white shadow-xs">
            <SocialIcon platform={selectedPlatform} className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
            <span>{label || activePreset.defaultLabel}</span>
            {username && (
              <span className="text-[10px] text-zinc-400 font-mono">({username})</span>
            )}
          </div>
        </div>

        {/* 4. Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-200 dark:border-[#27272a]">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {sDict.btnCancel}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={handleSave}>
            {sDict.btnSave}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

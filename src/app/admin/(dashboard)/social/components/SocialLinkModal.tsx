"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Link as LinkIcon,
  Search,
  ExternalLink,
  Check,
  Sparkles,
  Layers,
  Globe,
  Code2,
  Users,
  Briefcase,
  Tv,
} from "lucide-react";
import {
  SocialLinkItem,
  SOCIAL_PLATFORM_PRESETS,
  SocialPlatformPreset,
  detectSocialPlatform,
  extractUsernameFromUrl,
} from "@/types/social";
import {
  Button,
  Input,
  Modal,
  SocialIcon,
  Switch,
  Chip,
  Badge,
  toast,
} from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { AdminFormAlert, useAdminFormValidation, FormValidationSchema } from "@/components/admin";

interface SocialLinkFormValues {
  url: string;
  label: string;
}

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

type CategoryType = "ALL" | "DEV" | "PROFESSIONAL" | "SOCIAL" | "CREATIVE";

const CATEGORY_MAP: Record<CategoryType, string[]> = {
  ALL: [],
  DEV: ["github", "gitlab", "devto"],
  PROFESSIONAL: ["linkedin", "substack", "medium", "website"],
  SOCIAL: ["x", "discord", "telegram", "threads", "bluesky", "whatsapp", "reddit", "facebook"],
  CREATIVE: ["youtube", "instagram", "tiktok", "dribbble", "behance", "twitch", "spotify", "custom"],
};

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

  // Platform search & category state
  const [presetSearch, setPresetSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryType>("ALL");

  const socialValidationSchema = useMemo<FormValidationSchema<SocialLinkFormValues>>(() => ({
    url: {
      label: pDict.labelSocialUrl || "Tautan URL Media Sosial",
      required: "Tautan URL media sosial wajib diisi.",
      type: "url",
      elementId: "social-url-input",
    },
    label: {
      label: pDict.labelSocialName || "Nama / Label Kanal",
      required: "Nama atau label kanal sosial wajib diisi.",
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
    setPresetSearch("");
    setActiveCategory("ALL");
    clearAllErrors();
  }, [editingItem, initialPresetKey, isOpen]);

  // When user selects a platform preset
  const handleSelectPlatform = (preset: SocialPlatformPreset) => {
    setSelectedPlatform(preset.key);
    setSelectedIcon(preset.defaultIcon);

    // If current label was default or empty, replace with preset default
    if (!label || SOCIAL_PLATFORM_PRESETS.some((p) => p.defaultLabel === label)) {
      setLabel(preset.defaultLabel);
      clearError("label");
    }

    // If url is empty or was from another preset prefix, update prefix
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
      username: finalUsername || undefined,
      icon: selectedIcon,
      isEnabled,
    });

    onClose();
  };

  const activePreset =
    SOCIAL_PLATFORM_PRESETS.find((p) => p.key === selectedPlatform) ||
    SOCIAL_PLATFORM_PRESETS[0];

  // Filtered preset list based on search and category
  const filteredPresets = useMemo(() => {
    return SOCIAL_PLATFORM_PRESETS.filter((preset) => {
      // Category check
      if (activeCategory !== "ALL") {
        const allowedKeys = CATEGORY_MAP[activeCategory];
        if (!allowedKeys.includes(preset.key)) return false;
      }

      // Search check
      if (!presetSearch.trim()) return true;
      const q = presetSearch.toLowerCase();
      return (
        preset.name.toLowerCase().includes(q) ||
        preset.key.toLowerCase().includes(q) ||
        preset.defaultLabel.toLowerCase().includes(q)
      );
    });
  }, [presetSearch, activeCategory]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#800020] to-[#500014] text-white flex items-center justify-center shadow-xs">
            <SocialIcon platform={selectedPlatform} className="w-4 h-4" />
          </div>
          <div>
            <span>{editingItem ? sDict.modalEditTitle : sDict.modalAddTitle}</span>
            <span className="hidden sm:inline-block ml-2 text-xs font-normal text-zinc-400 font-sans">
              ({editingItem ? `ID: ${editingItem.id}` : "Preset Cepat & Kustom"})
            </span>
          </div>
        </div>
      }
      description={
        editingItem
          ? "Perbarui rincian akun sosial, URL, dan visibilitas di seluruh portofolio."
          : "Pilih platform dari preset yang tersedia atau masukkan konfigurasi tautan kustom Anda."
      }
      maxWidth="3xl"
      footer={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full">
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono hidden sm:flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Tersinkronisasi ke Hero, Footer &amp; Matriks /contact</span>
          </div>
          <div className="flex items-center gap-2.5 ml-auto w-full sm:w-auto justify-end">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="w-full sm:w-auto">
              {sDict.btnCancel}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSave}
              className="w-full sm:w-auto min-w-[120px]"
            >
              {sDict.btnSave}
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1 font-sans">
        {/* ============================================================== */}
        {/* KOLOM KIRI: Platform Preset Selector (5 Kolom Desktop)        */}
        {/* ============================================================== */}
        <div className="lg:col-span-5 flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold font-geist text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
              {pDict.labelChoosePlatform}
            </label>
            <Badge variant="zinc" size="sm">
              {filteredPresets.length} dari {SOCIAL_PLATFORM_PRESETS.length}
            </Badge>
          </div>

          {/* Search Platform Preset Input */}
          <div className="relative">
            <Input
              type="text"
              value={presetSearch}
              onChange={(e) => setPresetSearch(e.target.value)}
              placeholder="Cari platform..."
              leftIcon={<Search className="w-3.5 h-3.5 text-zinc-400" />}
            />
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-1">
            <Chip
              label="Semua"
              selected={activeCategory === "ALL"}
              onClick={() => setActiveCategory("ALL")}
              size="sm"
              variant="primary"
            />
            <Chip
              label="Developer"
              icon={<Code2 className="w-3 h-3" />}
              selected={activeCategory === "DEV"}
              onClick={() => setActiveCategory("DEV")}
              size="sm"
              variant="primary"
            />
            <Chip
              label="Profesional"
              icon={<Briefcase className="w-3 h-3" />}
              selected={activeCategory === "PROFESSIONAL"}
              onClick={() => setActiveCategory("PROFESSIONAL")}
              size="sm"
              variant="primary"
            />
            <Chip
              label="Sosial"
              icon={<Users className="w-3 h-3" />}
              selected={activeCategory === "SOCIAL"}
              onClick={() => setActiveCategory("SOCIAL")}
              size="sm"
              variant="primary"
            />
            <Chip
              label="Kreatif"
              icon={<Tv className="w-3 h-3" />}
              selected={activeCategory === "CREATIVE"}
              onClick={() => setActiveCategory("CREATIVE")}
              size="sm"
              variant="primary"
            />
          </div>

          {/* Scrollable Platform Grid */}
          <div className="max-h-[290px] sm:max-h-[340px] overflow-y-auto p-2 rounded-2xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121215] flex flex-col gap-1.5 scrollbar-thin">
            {filteredPresets.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-400">
                Tidak ada platform yang cocok dengan &quot;{presetSearch}&quot;.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {filteredPresets.map((preset) => {
                  const isSelected = selectedPlatform === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => handleSelectPlatform(preset)}
                      className={`flex items-center gap-2 p-2 rounded-xl text-left transition-all border text-xs font-medium ${
                        isSelected
                          ? "bg-white dark:bg-[#1e1e24] border-[#800020] dark:border-[#ffb2b6] text-zinc-900 dark:text-white shadow-xs font-semibold ring-1 ring-[#800020]/20"
                          : "bg-white/60 dark:bg-[#16161a] border-zinc-200/70 dark:border-[#26262c] text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-[#1c1c20] hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-[#800020] text-white dark:bg-[#ffb2b6] dark:text-[#500014]"
                            : "bg-zinc-100 dark:bg-[#25252c] text-zinc-600 dark:text-zinc-300"
                        }`}
                      >
                        <SocialIcon platform={preset.key} className="w-3.5 h-3.5" />
                      </div>
                      <span className="truncate flex-1 font-geist text-[11px] sm:text-xs">
                        {preset.name}
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ============================================================== */}
        {/* KOLOM KANAN: Form Inputs & Live Preview Card (7 Kolom Desktop) */}
        {/* ============================================================== */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Modular Alert Banner for Incomplete Social Link */}
          <AdminFormAlert
            errors={errorList}
            onDismiss={clearAllErrors}
            compact
            title="Tautan Belum Lengkap"
            description="Silakan lengkapi atau perbaiki kolom berikut sebelum menyimpan:"
          />

          <div className="p-4 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-[#27272a]/70">
              <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
                Konfigurasi Kanal
              </span>
              <Badge variant="burgundy" size="sm">
                {activePreset.name}
              </Badge>
            </div>

            {/* Platform Form Inputs */}
            <div className="flex flex-col gap-3.5">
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
                helperText="Label yang tampil saat pengunjung melihat atau mengarahkan kursor ke tautan ini."
              />

              <Input
                id="social-url-input"
                type="url"
                label={pDict.labelSocialUrl}
                placeholder={activePreset.urlPlaceholder}
                value={url}
                onChange={(e) => handleUrlChange(e.target.value)}
                error={errors.url}
                required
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

              {/* Standardized Switch Component in Elevated Container */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a]">
                <Switch
                  checked={isEnabled}
                  onChange={setIsEnabled}
                  label={pDict.labelStatusDisplay}
                  description={isEnabled ? pDict.toggleActiveDisplay : pDict.toggleHiddenDisplay}
                  color="emerald"
                />
              </div>
            </div>
          </div>

          {/* Interactive Live Card Preview */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-zinc-50 via-zinc-100/50 to-zinc-50 dark:from-[#131316] dark:via-[#161619] dark:to-[#111114] border border-dashed border-zinc-200 dark:border-[#2b2b32] flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Live Portfolio Card Preview
              </span>
              <Badge variant={isEnabled ? "emerald" : "zinc"} size="sm">
                {isEnabled ? "Aktif di Portofolio" : "Disembunyikan"}
              </Badge>
            </div>

            {/* The rendered preview card */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#1b1b20] border border-zinc-200 dark:border-[#2e2e36] shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
                  <SocialIcon platform={selectedPlatform} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
                      {label || activePreset.defaultLabel}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 font-mono">
                      {selectedPlatform}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-400 truncate mt-0.5">
                    {username && (
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300 font-mono text-[11px]">
                        {username}
                      </span>
                    )}
                    {username && url && <span>•</span>}
                    <span className="truncate text-zinc-400 text-[11px]">
                      {url || activePreset.urlPlaceholder}
                    </span>
                  </div>
                </div>
              </div>

              {url && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-zinc-100 dark:bg-[#25252c] text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors shrink-0"
                  title="Uji coba tautan ini"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

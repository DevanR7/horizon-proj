"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import {
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Globe,
  Share2,
  Eye,
  EyeOff,
  Zap,
} from "lucide-react";
import {
  SocialLinkItem,
  SOCIAL_PLATFORM_PRESETS,
} from "@/types/social";
import { Button, SocialIcon, toast } from "@/components/ui";
import type { SocialLinkSaveData } from "./SocialLinkModal";
import { useLanguage } from "@/context/LanguageContext";

const SocialLinkModal = dynamic(
  () => import("./SocialLinkModal").then((m) => m.SocialLinkModal),
  { ssr: false }
);

interface ProfileSocialLinksManagerProps {
  socialLinks: SocialLinkItem[];
  onChange: (items: SocialLinkItem[]) => void;
  onGithubChange?: (url: string) => void;
  onLinkedinChange?: (url: string) => void;
}

export function ProfileSocialLinksManager({
  socialLinks,
  onChange,
  onGithubChange,
  onLinkedinChange,
}: ProfileSocialLinksManagerProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SocialLinkItem | null>(null);
  const [presetKey, setPresetKey] = useState("github");

  // Synchronize legacy fields
  const syncLegacyFields = (items: SocialLinkItem[]) => {
    const gh = items.find((i) => i.platform === "github" && i.isEnabled)?.url || "";
    const li = items.find((i) => i.platform === "linkedin" && i.isEnabled)?.url || "";
    onGithubChange?.(gh);
    onLinkedinChange?.(li);
  };

  const updateItems = (newItems: SocialLinkItem[]) => {
    onChange(newItems);
    syncLegacyFields(newItems);
  };

  // Open modal for new item
  const handleOpenAdd = (key: string = "github") => {
    setEditingItem(null);
    setPresetKey(key);
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEdit = (item: SocialLinkItem) => {
    setEditingItem(item);
    setPresetKey(item.platform);
    setIsModalOpen(true);
  };

  // Save handler passed to modal
  const handleSaveItem = (data: SocialLinkSaveData) => {
    if (editingItem) {
      const updated = socialLinks.map((item) =>
        item.id === editingItem.id
          ? {
              ...item,
              platform: data.platform,
              label: data.label,
              url: data.url,
              username: data.username,
              icon: data.icon,
              isEnabled: data.isEnabled,
            }
          : item
      );
      updateItems(updated);
      toast.success(`${data.label}: ${pDict.toastSocialUpdated}`);
    } else {
      const newItem: SocialLinkItem = {
        id: `social-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        platform: data.platform,
        label: data.label,
        url: data.url,
        username: data.username,
        icon: data.icon,
        isEnabled: data.isEnabled,
      };
      updateItems([...socialLinks, newItem]);
      toast.success(`${data.label}: ${pDict.toastSocialAdded}`);
    }

    setIsModalOpen(false);
    setEditingItem(null);
  };

  // Delete
  const handleDelete = (id: string, itemLabel: string) => {
    const updated = socialLinks.filter((item) => item.id !== id);
    updateItems(updated);
    toast.info(`${itemLabel}: ${pDict.toastSocialDeleted}`);
  };

  // Toggle Enabled
  const handleToggleEnabled = (id: string) => {
    const updated = socialLinks.map((item) =>
      item.id === id ? { ...item, isEnabled: !item.isEnabled } : item
    );
    updateItems(updated);
  };

  // Reorder
  const handleMove = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= socialLinks.length) return;
    const copy = [...socialLinks];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;
    updateItems(copy);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#800020]/[0.04] dark:bg-[#800020]/[0.06] border border-[#800020]/20">
        <div>
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <h4 className="font-semibold text-zinc-900 dark:text-white text-xs uppercase tracking-wider">
              {pDict.socialManagerTitle}
            </h4>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            {pDict.socialManagerDesc}
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => handleOpenAdd("github")}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
          className="self-start sm:self-auto shrink-0 shadow-xs"
        >
          {pDict.btnAddSocial}
        </Button>
      </div>

      {/* Quick Add Pills from top platforms */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium mr-1 flex items-center gap-1">
          <Zap className="w-3 h-3 text-amber-500" />
          {pDict.popularOptions}
        </span>
        {SOCIAL_PLATFORM_PRESETS.slice(0, 7).map((preset) => {
          const isAdded = socialLinks.some((l) => l.platform === preset.key);
          if (isAdded) return null;
          return (
            <button
              key={preset.key}
              type="button"
              onClick={() => handleOpenAdd(preset.key)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 hover:bg-rose-50 dark:hover:bg-[#6b081e]/30 text-zinc-700 dark:text-zinc-300 hover:text-[#800020] dark:hover:text-[#ffb2b6] border border-zinc-200/80 dark:border-zinc-700/80 hover:border-rose-300 dark:hover:border-[#800020]/50 text-[11px] transition-all cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020]"
            >
              <SocialIcon platform={preset.defaultIcon} className="w-3 h-3" />
              <span>+ {preset.name}</span>
            </button>
          );
        })}
      </div>

      {/* List of configured social media */}
      {socialLinks.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 text-center flex flex-col items-center justify-center gap-2 bg-zinc-50/50 dark:bg-zinc-900/20">
          <Globe className="w-8 h-8 text-zinc-400" />
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {pDict.emptySocialTitle}
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {pDict.emptySocialDesc}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {socialLinks.map((item, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === socialLinks.length - 1;

            return (
              <div
                key={item.id}
                className={`p-3 sm:p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  item.isEnabled
                    ? "bg-white dark:bg-[#121216] border-zinc-200/90 dark:border-[#27272a] shadow-xs"
                    : "bg-zinc-50/60 dark:bg-[#101014]/60 border-dashed border-zinc-300 dark:border-zinc-800 opacity-60"
                }`}
              >
                {/* Left: Reorder Buttons, Icon & Details */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={isFirst}
                      onClick={() => handleMove(idx, "up")}
                      className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 disabled:opacity-20 disabled:hover:text-zinc-400 transition-colors cursor-pointer"
                      title="Move Up"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isLast}
                      onClick={() => handleMove(idx, "down")}
                      className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 disabled:opacity-20 disabled:hover:text-zinc-400 transition-colors cursor-pointer"
                      title="Move Down"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Platform Icon Badge */}
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0 text-zinc-800 dark:text-zinc-100 shadow-xs">
                    <SocialIcon platform={item.icon || item.platform} className="w-4 h-4" />
                  </div>

                  {/* Label, Username, URL */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
                        {item.label}
                      </span>
                      {item.username && (
                        <span className="text-[11px] font-geist font-medium text-[#800020] dark:text-[#ffb2b6] truncate">
                          {item.username}
                        </span>
                      )}
                      {!item.isEnabled && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500 font-geist font-medium">
                          {pDict.badgeSocialHidden}
                        </span>
                      )}
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors truncate block flex items-center gap-1 font-sans mt-0.5"
                    >
                      <span className="truncate">{item.url}</span>
                      <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
                    </a>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  {/* Enable / Disable toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleEnabled(item.id)}
                    className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                      item.isEnabled
                        ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border-zinc-200 dark:border-zinc-700"
                    }`}
                    title={item.isEnabled ? pDict.badgeSocialHidden : pDict.badgeSocialActive}
                  >
                    {item.isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>

                  {/* Edit button */}
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    title={pDict.modalTitleEdit}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.label)}
                    className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                    title={pDict.btnDeletePhoto}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Code-split Add / Edit Social Link Modal */}
      {isModalOpen && (
        <SocialLinkModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingItem(null);
          }}
          editingItem={editingItem}
          initialPresetKey={presetKey}
          onSave={handleSaveItem}
        />
      )}
    </div>
  );
}

export default ProfileSocialLinksManager;

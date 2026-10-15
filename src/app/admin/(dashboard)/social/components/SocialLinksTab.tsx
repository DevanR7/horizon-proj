"use client";

import React, { useState, useMemo } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Edit3,
  Trash2,
  ExternalLink,
  Share2,
  Sparkles,
} from "lucide-react";
import { Button, Input, SocialIcon, toast } from "@/components/ui";
import {
  SocialLinkItem,
  SOCIAL_PLATFORM_PRESETS,
} from "@/types/social";
import { useLanguage } from "@/context/LanguageContext";
import dynamic from "next/dynamic";
import type { SocialLinkSaveData } from "./SocialLinkModal";

const SocialLinkModal = dynamic(
  () => import("./SocialLinkModal").then((m) => m.SocialLinkModal),
  { ssr: false }
);

const ConfirmDialog = dynamic(
  () => import("@/components/ui/ConfirmDialog").then((m) => m.ConfirmDialog),
  { ssr: false }
);

interface SocialLinksTabProps {
  socialLinks: SocialLinkItem[];
  onChange: (items: SocialLinkItem[]) => void;
  onSaveInstant?: () => void;
}

export function SocialLinksTab({
  socialLinks,
  onChange,
}: SocialLinksTabProps) {
  const { t } = useLanguage();
  const sDict = t.admin.social;

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "HIDDEN">("ALL");

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SocialLinkItem | null>(null);
  const [presetKey, setPresetKey] = useState("github");
  const [deleteTarget, setDeleteTarget] = useState<SocialLinkItem | null>(null);

  // Quick Preset Add
  const handleOpenAdd = (key: string = "github") => {
    setEditingItem(null);
    setPresetKey(key);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: SocialLinkItem) => {
    setEditingItem(item);
    setPresetKey(item.platform);
    setModalOpen(true);
  };

  const handleSaveModal = (data: SocialLinkSaveData) => {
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
      onChange(updated);
      toast.success(sDict.toastLinkUpdated.replace("{label}", data.label));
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
      onChange([...socialLinks, newItem]);
      toast.success(sDict.toastLinkAdded.replace("{label}", data.label));
    }
  };

  const handleToggleEnabled = (id: string) => {
    const updated = socialLinks.map((item) =>
      item.id === id ? { ...item, isEnabled: !item.isEnabled } : item
    );
    onChange(updated);
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= socialLinks.length) return;

    const copy = [...socialLinks];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;
    onChange(copy);
    toast.success(sDict.toastReordered);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const updated = socialLinks.filter((item) => item.id !== deleteTarget.id);
    onChange(updated);
    toast.success(sDict.toastLinkDeleted.replace("{label}", deleteTarget.label));
    setDeleteTarget(null);
  };

  // Filtered List
  const filteredLinks = useMemo(() => {
    return socialLinks.filter((item) => {
      // Status filter
      if (statusFilter === "ACTIVE" && !item.isEnabled) return false;
      if (statusFilter === "HIDDEN" && item.isEnabled) return false;

      // Search query
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        item.label.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q) ||
        (item.username && item.username.toLowerCase().includes(q)) ||
        (item.url && item.url.toLowerCase().includes(q))
      );
    });
  }, [socialLinks, search, statusFilter]);

  // Frequently used quick presets for 1-click addition
  const popularPresets = [
    "github",
    "linkedin",
    "x",
    "discord",
    "instagram",
    "telegram",
    "youtube",
    "bluesky",
    "whatsapp",
    "medium",
  ];

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* 1. Header & Quick Presets Toolbar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              {sDict.linksTitle}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
              {sDict.linksDesc}
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleOpenAdd("github")}
            leftIcon={<Plus className="w-4 h-4" />}
            className="shrink-0"
          >
            {sDict.btnAddLink}
          </Button>
        </div>

        {/* Quick Presets Pills */}
        <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1 font-geist">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            {sDict.quickPresetsLabel}
          </span>
          {popularPresets.map((key) => {
            const p = SOCIAL_PLATFORM_PRESETS.find((x) => x.key === key);
            if (!p) return null;
            const alreadyAdded = socialLinks.some((i) => i.platform === key);

            return (
              <button
                key={key}
                type="button"
                onClick={() => handleOpenAdd(key)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  alreadyAdded
                    ? "bg-zinc-100 dark:bg-[#1f1f23] text-zinc-600 dark:text-zinc-300 hover:border-[#800020]/40 border border-zinc-200 dark:border-[#27272a]"
                    : "bg-zinc-50 dark:bg-[#18181b] text-zinc-700 dark:text-zinc-200 hover:bg-[#800020]/10 hover:text-[#800020] dark:hover:text-[#ffb2b6] border border-dashed border-zinc-300 dark:border-zinc-700"
                }`}
              >
                <SocialIcon platform={key} className="w-3.5 h-3.5" />
                <span>{p.name}</span>
                {!alreadyAdded && <Plus className="w-3 h-3 ml-0.5 text-zinc-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={sDict.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-[#800020] dark:focus:border-[#ffb2b6]"
          />
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          {(["ALL", "ACTIVE", "HIDDEN"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setStatusFilter(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-geist transition-all ${
                statusFilter === mode
                  ? "bg-[#800020] text-white shadow-xs"
                  : "bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#202025]"
              }`}
            >
              {mode === "ALL" && sDict.filterAll}
              {mode === "ACTIVE" && sDict.filterActive}
              {mode === "HIDDEN" && sDict.filterHidden}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Links List */}
      {filteredLinks.length === 0 ? (
        <div className="p-12 rounded-2xl border border-dashed border-zinc-200 dark:border-[#27272a] bg-white dark:bg-[#151518] text-center flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center border border-[#800020]/20">
            <Share2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
              {sDict.emptyTitle}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm">
              {sDict.emptyDesc}
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleOpenAdd("github")}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            {sDict.btnAddLink}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredLinks.map((item) => {
            const originalIndex = socialLinks.findIndex((i) => i.id === item.id);
            const isFirst = originalIndex === 0;
            const isLast = originalIndex === socialLinks.length - 1;

            return (
              <div
                key={item.id}
                className={`p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#151518] border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs ${
                  item.isEnabled
                    ? "border-zinc-200/90 dark:border-[#27272a] hover:border-[#800020]/30 dark:hover:border-[#ffb2b6]/30"
                    : "border-zinc-200/60 dark:border-[#27272a]/60 opacity-65 bg-zinc-50/50 dark:bg-[#121215]/50"
                }`}
              >
                {/* Left: Icon, Platform & Handle */}
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-[#1e1e24] border border-zinc-200 dark:border-[#2c2c32] flex items-center justify-center text-zinc-700 dark:text-zinc-200 shrink-0">
                    <SocialIcon platform={item.platform} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white font-geist truncate">
                        {item.label}
                      </span>
                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold ${
                          item.isEnabled
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                            : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                        }`}
                      >
                        {item.isEnabled ? sDict.statusActiveBadge : sDict.statusHiddenBadge}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-400 truncate mt-0.5 font-sans">
                      {item.username && (
                        <span className="text-zinc-600 dark:text-zinc-300 font-semibold font-mono text-[11px]">
                          {item.username}
                        </span>
                      )}
                      {item.username && item.url && <span>•</span>}
                      {item.url && (
                        <span className="truncate text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">
                          {item.url}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Actions & Reorder */}
                <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-[#27272a]/50">
                  {/* Move Up/Down */}
                  <div className="flex items-center bg-zinc-100 dark:bg-[#1c1c20] rounded-lg p-0.5 border border-zinc-200/80 dark:border-[#2a2a30]">
                    <button
                      type="button"
                      disabled={isFirst}
                      onClick={() => handleMove(originalIndex, "up")}
                      className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title={sDict.btnMoveUp}
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isLast}
                      onClick={() => handleMove(originalIndex, "down")}
                      className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title={sDict.btnMoveDown}
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Toggle Visibility */}
                  <button
                    type="button"
                    onClick={() => handleToggleEnabled(item.id)}
                    className={`p-2 rounded-lg border transition-all ${
                      item.isEnabled
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:text-zinc-600"
                    }`}
                    title={sDict.btnToggleVisibility}
                  >
                    {item.isEnabled ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {/* Test Link */}
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1c1c20] border border-zinc-200 dark:border-[#2a2a30] text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
                      title={sDict.btnTestLink}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1c1c20] border border-zinc-200 dark:border-[#2a2a30] text-zinc-600 dark:text-zinc-300 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
                    title={sDict.btnEdit}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1c1c20] border border-zinc-200 dark:border-[#2a2a30] text-rose-500 hover:bg-rose-500/10 transition-colors"
                    title={sDict.btnDelete}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <SocialLinkModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingItem={editingItem}
        initialPresetKey={presetKey}
        onSave={handleSaveModal}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={sDict.deleteConfirmTitle}
        description={sDict.deleteConfirmDesc.replace("{label}", deleteTarget?.label || "")}
        confirmText={sDict.deleteConfirmBtn}
        cancelText={sDict.btnCancel}
      />
    </div>
  );
}

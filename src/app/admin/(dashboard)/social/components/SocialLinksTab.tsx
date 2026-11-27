"use client";

import React, { useState, useMemo } from "react";
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Edit3,
  Trash2,
  ExternalLink,
  Share2,
  Zap,
  Info,
} from "lucide-react";
import {
  Button,
  Input,
  SocialIcon,
  Badge,
  Chip,
  Tooltip,
  ConfirmDialog,
  toast,
} from "@/components/ui";
import {
  AdminEmptyState,
  AdminActionMenu,
  AdminTableCheckbox,
  AdminFloatingBar,
} from "@/components/admin";
import {
  SocialLinkItem,
  SOCIAL_PLATFORM_PRESETS,
} from "@/types/social";
import { useLanguage } from "@/context/LanguageContext";
import { saveSocialLinksAction } from "../actions";
import dynamic from "next/dynamic";
import type { SocialLinkSaveData } from "./SocialLinkModal";

const SocialLinkModal = dynamic(
  () => import("./SocialLinkModal").then((m) => m.SocialLinkModal),
  { ssr: false }
);
const SocialDetailModal = dynamic(
  () => import("./SocialDetailModal").then((m) => m.SocialDetailModal),
  { ssr: false }
);

interface SocialLinksTabProps {
  socialLinks: SocialLinkItem[];
  onChange: (items: SocialLinkItem[]) => void;
  onSaveInstant?: () => void;
  onSelectionChange?: (hasSelection: boolean) => void;
}

export function SocialLinksTab({
  socialLinks,
  onChange,
  onSelectionChange,
}: SocialLinksTabProps) {
  const { t, language } = useLanguage();
  const sDict = t.admin.social;

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "HIDDEN">("ALL");

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SocialLinkItem | null>(null);
  const [detailItem, setDetailItem] = useState<SocialLinkItem | null>(null);
  const [presetKey, setPresetKey] = useState("github");
  const [deleteTarget, setDeleteTarget] = useState<SocialLinkItem | null>(null);

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [isBulkLoading, setIsBulkLoading] = useState(false);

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

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      onSelectionChange?.(next.size > 0);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredLinks.length && filteredLinks.length > 0) {
      setSelectedIds(new Set());
      onSelectionChange?.(false);
    } else {
      const next = new Set(filteredLinks.map((i) => i.id));
      setSelectedIds(next);
      onSelectionChange?.(true);
    }
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
    onSelectionChange?.(false);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setIsBulkLoading(true);
    try {
      const updated = socialLinks.filter((item) => !selectedIds.has(item.id));
      onChange(updated);
      const res = await saveSocialLinksAction(updated);
      if (res.success) {
        toast.success(`${selectedIds.size} tautan sosial berhasil dihapus.`);
      } else {
        toast.error(res.error || "Gagal menghapus tautan sosial.");
      }
      setSelectedIds(new Set());
      onSelectionChange?.(false);
      setShowBulkDeleteConfirm(false);
    } catch {
      toast.error("Terjadi kesalahan saat menghapus tautan.");
    } finally {
      setIsBulkLoading(false);
    }
  };

  const handleBulkToggle = async (enable: boolean) => {
    if (selectedIds.size === 0) return;
    setIsBulkLoading(true);
    try {
      const updated = socialLinks.map((item) =>
        selectedIds.has(item.id) ? { ...item, isEnabled: enable } : item
      );
      onChange(updated);
      const res = await saveSocialLinksAction(updated);
      if (res.success) {
        toast.success(
          enable
            ? `${selectedIds.size} tautan sosial berhasil diaktifkan.`
            : `${selectedIds.size} tautan sosial berhasil disembunyikan.`
        );
      } else {
        toast.error(res.error || "Gagal mengubah status tautan.");
      }
      setSelectedIds(new Set());
      onSelectionChange?.(false);
    } catch {
      toast.error("Terjadi kesalahan saat mengubah status tautan.");
    } finally {
      setIsBulkLoading(false);
    }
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

        {/* Quick Presets with local Chip Component */}
        <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1 font-geist mr-1">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            {sDict.quickPresetsLabel}
          </span>
          {popularPresets.map((key) => {
            const p = SOCIAL_PLATFORM_PRESETS.find((x) => x.key === key);
            if (!p) return null;
            const alreadyAdded = socialLinks.some((i) => i.platform === key);

            return (
              <Chip
                key={key}
                label={p.name}
                selected={alreadyAdded}
                prefix={alreadyAdded ? "✓" : "+"}
                icon={<SocialIcon platform={key} className="w-3.5 h-3.5" />}
                onClick={() => handleOpenAdd(key)}
                size="sm"
                variant="primary"
              />
            );
          })}
        </div>
      </div>

      {/* 2. Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={sDict.searchPlaceholder}
            leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
          />
        </div>

        {/* Status Filter with local Chip Component */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <Chip
            label={sDict.filterAll}
            selected={statusFilter === "ALL"}
            onClick={() => setStatusFilter("ALL")}
            size="sm"
            variant="primary"
          />
          <Chip
            label={sDict.filterActive}
            selected={statusFilter === "ACTIVE"}
            onClick={() => setStatusFilter("ACTIVE")}
            size="sm"
            variant="primary"
          />
          <Chip
            label={sDict.filterHidden}
            selected={statusFilter === "HIDDEN"}
            onClick={() => setStatusFilter("HIDDEN")}
            size="sm"
            variant="primary"
          />
        </div>
      </div>

      {/* Quick Selection Strip */}
      {filteredLinks.length > 0 && (
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-zinc-50 dark:bg-[#151518] rounded-xl border border-zinc-200/70 dark:border-[#27272a]/70 text-xs">
          <div className="flex items-center gap-2.5">
            <AdminTableCheckbox
              checked={
                filteredLinks.length > 0 &&
                filteredLinks.every((i) => selectedIds.has(i.id))
              }
              indeterminate={
                filteredLinks.some((i) => selectedIds.has(i.id)) &&
                !filteredLinks.every((i) => selectedIds.has(i.id))
              }
              onChange={handleSelectAll}
              aria-label="Pilih semua tautan sosial"
            />
            <span className="text-zinc-600 dark:text-zinc-400 font-medium">
              Pilih Semua ({filteredLinks.length})
            </span>
            {selectedIds.size > 0 && (
              <Badge variant="burgundy" size="sm">
                {selectedIds.size} dipilih
              </Badge>
            )}
          </div>
          {selectedIds.size > 0 && (
            <button
              type="button"
              onClick={handleClearSelection}
              className="text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020] rounded-xs"
            >
              Batalkan Pilihan ({selectedIds.size})
            </button>
          )}
        </div>
      )}

      {/* 3. Links List with local AdminEmptyState */}
      {filteredLinks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-[#27272a] bg-white dark:bg-[#151518]">
          <AdminEmptyState
            icon={<Share2 className="w-6 h-6 text-[#800020] dark:text-[#ffb2b6]" />}
            title={sDict.emptyTitle}
            description={sDict.emptyDesc}
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleOpenAdd("github")}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                {sDict.btnAddLink}
              </Button>
            }
          />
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
                      <Badge
                        variant={item.isEnabled ? "emerald" : "zinc"}
                        size="sm"
                      >
                        {item.isEnabled ? sDict.statusActiveBadge : sDict.statusHiddenBadge}
                      </Badge>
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

                {/* Right: Actions with standardized Tooltips */}
                <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-[#27272a]/50">
                  {/* Move Up/Down Controls */}
                  <div className="flex items-center bg-zinc-100 dark:bg-[#1c1c20] rounded-lg p-0.5 border border-zinc-200/80 dark:border-[#2a2a30]">
                    <Tooltip content={sDict.btnMoveUp} side="top">
                      <button
                        type="button"
                        disabled={isFirst}
                        onClick={() => handleMove(originalIndex, "up")}
                        className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                    <Tooltip content={sDict.btnMoveDown} side="top">
                      <button
                        type="button"
                        disabled={isLast}
                        onClick={() => handleMove(originalIndex, "down")}
                        className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  </div>

                  {/* Edit */}
                  <Tooltip content={sDict.btnEdit} side="top">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      className="p-2 rounded-lg bg-zinc-100 dark:bg-[#1c1c20] border border-zinc-200 dark:border-[#2a2a30] text-zinc-600 dark:text-zinc-300 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>

                  {/* Action Menu */}
                  <AdminActionMenu
                    mode="dots"
                    size="sm"
                    variant="secondary"
                    align="end"
                    ariaLabel={language === "en" ? "Link Actions" : "Aksi Tautan"}
                    items={[
                      {
                        label: sDict.btnDetail,
                        icon: <Info className="w-4 h-4" />,
                        onClick: () => setDetailItem(item),
                      },
                      ...(item.url
                        ? [
                            {
                              label: sDict.btnTestLink,
                              icon: <ExternalLink className="w-4 h-4" />,
                              href: item.url,
                              external: true,
                            },
                          ]
                        : []),
                      {
                        label: item.isEnabled
                          ? (language === "en" ? "Hide / Disable" : "Sembunyikan")
                          : (language === "en" ? "Show / Enable" : "Tampilkan"),
                        icon: item.isEnabled ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        ),
                        onClick: () => handleToggleEnabled(item.id),
                      },
                      { separator: true },
                      {
                        label: sDict.btnDelete,
                        icon: <Trash2 className="w-4 h-4" />,
                        variant: "danger" as const,
                        onClick: () => setDeleteTarget(item),
                      },
                    ]}
                  />

                  {/* Bottom-Right Checkbox */}
                  <div className="pl-1.5 ml-1 border-l border-zinc-200 dark:border-[#27272a] flex items-center">
                    <AdminTableCheckbox
                      checked={selectedIds.has(item.id)}
                      onChange={() => handleToggleSelect(item.id)}
                      aria-label={`Pilih tautan: ${item.label}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Show / Detail Preview Modal */}
      {Boolean(detailItem) && (
        <SocialDetailModal
          isOpen={Boolean(detailItem)}
          onClose={() => setDetailItem(null)}
          item={detailItem}
          onEdit={(target) => handleOpenEdit(target)}
        />
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <SocialLinkModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          editingItem={editingItem}
          initialPresetKey={presetKey}
          onSave={handleSaveModal}
        />
      )}

      {/* Standardized Confirm Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={sDict.deleteConfirmTitle}
        description={sDict.deleteConfirmDesc.replace("{label}", deleteTarget?.label || "")}
        confirmText={sDict.deleteConfirmBtn}
        cancelText={sDict.btnCancel}
      />

      {/* Floating Bar for Bulk Actions */}
      <AdminFloatingBar
        show={selectedIds.size > 0}
        status="changed"
        message={`${selectedIds.size} tautan dipilih`}
        description="Lakukan aksi serentak untuk tautan sosial yang dipilih"
        saveLabel="Hapus Terpilih"
        saveIcon={<Trash2 className="w-4 h-4" />}
        onSave={() => setShowBulkDeleteConfirm(true)}
        isLoading={isBulkLoading}
        onCancel={handleClearSelection}
        cancelLabel="Batal"
        extraActions={
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => handleBulkToggle(true)}
              disabled={isBulkLoading}
              className="text-xs h-7 px-2.5 font-medium border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
            >
              Tampilkan
            </Button>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => handleBulkToggle(false)}
              disabled={isBulkLoading}
              className="text-xs h-7 px-2.5 font-medium border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 cursor-pointer"
            >
              Sembunyikan
            </Button>
          </div>
        }
        enableKeyboardShortcut={false}
      />

      {/* Bulk Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={showBulkDeleteConfirm}
        onClose={() => setShowBulkDeleteConfirm(false)}
        onConfirm={handleBulkDelete}
        title="Hapus Tautan Terpilih"
        description={`Apakah Anda yakin ingin menghapus ${selectedIds.size} tautan sosial yang dipilih? Tindakan ini akan menghapus tautan dari profil portofolio.`}
        confirmText="Hapus Sekarang"
        cancelText="Batal"
        variant="danger"
        isLoading={isBulkLoading}
      />
    </div>
  );
}

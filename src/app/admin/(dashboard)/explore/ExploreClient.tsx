"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  Compass,
  Cpu,
  ShieldCheck,
  Layers,
  BriefcaseBusiness,
  Award,
  Users,
  Sparkles,
  DownloadCloud,
  ArrowUp,
  ArrowDown,
  Search,
  X,
  Code2,
  Terminal,
  Workflow,
  Zap,
  GripVertical,
  LayoutGrid,
  List,
  Eye,
  EyeOff,
} from "lucide-react";
import { AdminPageHeader, AdminEmptyState, TabSwitcher, AdminFloatingBar, AdminTableCheckbox } from "@/components/admin";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Tooltip } from "@/components/ui/Tooltip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "@/components/ui/Toast";
import { stripHtml } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { ExploreCardItem } from "./types";
import { ExploreStatsCards } from "./components/ExploreStatsCards";
import { ExploreCardFormModal } from "./components/ExploreCardFormModal";
import {
  saveExploreCardAction,
  deleteExploreCardAction,
  toggleActiveExploreCardAction,
  reorderExploreCardsAction,
  seedDefaultExploreCardsAction,
  bulkDeleteExploreCardsAction,
  bulkToggleActiveExploreCardsAction,
} from "./actions";

export interface ExploreClientProps {
  initialCards: ExploreCardItem[];
}

type StatusFilter = "ALL" | "ACTIVE" | "DRAFT";

function getIconComponent(name?: string | null) {
  const key = (name || "").toLowerCase();
  switch (key) {
    case "cpu":
      return Cpu;
    case "shieldcheck":
      return ShieldCheck;
    case "layers":
      return Layers;
    case "briefcasebusiness":
    case "briefcase":
      return BriefcaseBusiness;
    case "award":
      return Award;
    case "users":
      return Users;
    case "terminal":
      return Terminal;
    case "workflow":
      return Workflow;
    case "zap":
      return Zap;
    case "code2":
      return Code2;
    case "sparkles":
      return Sparkles;
    default:
      return Compass;
  }
}

export function ExploreClient({ initialCards }: ExploreClientProps) {
  const router = useRouter();
  const [cards, setCards] = useState<ExploreCardItem[]>(initialCards);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 250);
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Drag & Drop arrange state
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  // Dialog & Mutation state
  const [selectedCard, setSelectedCard] = useState<ExploreCardItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState<ExploreCardItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [isPending, startTransition] = React.useTransition();

  // Reset selection on search or filter change
  React.useEffect(() => {
    setSelectedIds([]);
  }, [searchQuery, selectedStatus]);

  // Sync state if initialCards changes externally
  React.useEffect(() => {
    setCards(initialCards);
  }, [initialCards]);

  // Filtered Cards
  const filteredCards = useMemo(() => {
    return cards.filter((card) => {
      // Status filter
      if (selectedStatus === "ACTIVE" && !card.isActive) {
        return false;
      }
      if (selectedStatus === "DRAFT" && card.isActive) {
        return false;
      }

      // Keyword search
      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase().trim();
        const tEn = card.title?.toLowerCase() || "";
        const tId = card.titleId?.toLowerCase() || "";
        const dEn = card.description?.toLowerCase() || "";
        const dId = card.descriptionId?.toLowerCase() || "";
        const href = card.href?.toLowerCase() || "";
        const badge = card.badgeText?.toLowerCase() || "";

        return (
          tEn.includes(query) ||
          tId.includes(query) ||
          dEn.includes(query) ||
          dId.includes(query) ||
          href.includes(query) ||
          badge.includes(query)
        );
      }

      return true;
    });
  }, [cards, selectedStatus, debouncedSearch]);

  // Bulk Selection Calculations & Handlers
  const filteredCardIds = useMemo(
    () => filteredCards.map((c) => c.id),
    [filteredCards]
  );
  const isAllSelected =
    filteredCardIds.length > 0 &&
    filteredCardIds.every((id) => selectedIds.includes(id));

  const handleSelectRow = (id: number, selected: boolean) => {
    setSelectedIds((prev) =>
      selected ? [...prev, id] : prev.filter((item) => item !== id)
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filteredCardIds])));
    } else {
      setSelectedIds((prev) => prev.filter((id) => !filteredCardIds.includes(id)));
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    startTransition(async () => {
      const res = await bulkDeleteExploreCardsAction(selectedIds);
      if (res.success) {
        toast.success(`${selectedIds.length} kartu eksplorasi berhasil dihapus.`);
        setCards((prev) => prev.filter((c) => !selectedIds.includes(c.id)));
        setSelectedIds([]);
      } else {
        toast.error(res.error || "Gagal menghapus kartu terpilih.");
      }
      setBulkDeleteDialogOpen(false);
    });
  };

  const handleBulkToggleActive = (isActive: boolean) => {
    if (selectedIds.length === 0) return;
    const targetIds = [...selectedIds];
    setCards((prev) =>
      prev.map((c) => (targetIds.includes(c.id) ? { ...c, isActive } : c))
    );

    startTransition(async () => {
      const res = await bulkToggleActiveExploreCardsAction(targetIds, isActive);
      if (res.success) {
        toast.success(`Status ${targetIds.length} kartu berhasil diperbarui.`);
        setSelectedIds([]);
      } else {
        toast.error(res.error || "Gagal mengubah status aktif massal.");
        router.refresh();
      }
    });
  };

  const handleOpenCreate = () => {
    setSelectedCard(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (card: ExploreCardItem) => {
    setSelectedCard(card);
    setIsFormOpen(true);
  };

  const handleSave = async (formData: FormData) => {
    const res = await saveExploreCardAction(formData);
    if (res.success && res.card) {
      const saved = res.card;
      setCards((prev) => {
        const exists = prev.some((c) => c.id === saved.id);
        if (exists) {
          return prev
            .map((c) => (c.id === saved.id ? saved : c))
            .sort((a, b) => a.order - b.order);
        }
        return [...prev, saved].sort((a, b) => a.order - b.order);
      });
      toast.success(
        formData.get("id")
          ? "Kartu eksplorasi berhasil diperbarui."
          : "Kartu eksplorasi baru berhasil ditambahkan."
      );
    } else {
      toast.error(res.error || "Gagal menyimpan kartu eksplorasi.");
    }
    return res;
  };

  const handleToggleActive = async (id: number) => {
    const target = cards.find((c) => c.id === id);
    if (!target) return;
    const newStatus = !target.isActive;

    // Optimistic toggle
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: newStatus } : c))
    );

    const res = await toggleActiveExploreCardAction(id);
    if (res.success) {
      toast.success(
        newStatus
          ? "Kartu eksplorasi diaktifkan di beranda."
          : "Kartu eksplorasi dialihkan ke draft."
      );
    } else {
      // Revert if failed
      setCards((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isActive: !newStatus } : c))
      );
      toast.error(res.error || "Gagal mengubah status aktif kartu.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;
    setIsDeleting(true);
    try {
      const res = await deleteExploreCardAction(deleteCandidate.id);
      if (res.success) {
        setCards((prev) => prev.filter((c) => c.id !== deleteCandidate.id));
        toast.success("Kartu eksplorasi berhasil dihapus.");
        setDeleteCandidate(null);
      } else {
        toast.error(res.error || "Gagal menghapus kartu eksplorasi.");
      }
    } catch {
      toast.error("Terjadi kesalahan sistem saat menghapus kartu.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMoveOrder = async (id: number, direction: "up" | "down") => {
    const sorted = [...cards].sort((a, b) => a.order - b.order);
    const currIndex = sorted.findIndex((c) => c.id === id);
    if (currIndex === -1) return;

    const targetIndex = direction === "up" ? currIndex - 1 : currIndex + 1;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;

    const currItem = sorted[currIndex];
    const targetItem = sorted[targetIndex];

    const updatedList = [...sorted];
    updatedList[currIndex] = targetItem;
    updatedList[targetIndex] = currItem;

    const normalized = updatedList.map((item, idx) => ({
      ...item,
      order: idx + 1,
    }));

    setCards(normalized);
    setIsReordering(true);

    try {
      const payload = normalized.map((c) => ({ id: c.id, order: c.order }));
      const res = await reorderExploreCardsAction(payload);
      if (res.success) {
        toast.success("Urutan kartu berhasil disinkronisasi.");
      } else {
        setCards(cards); // Revert
        toast.error(res.error || "Gagal memperbarui urutan kartu.");
      }
    } catch {
      setCards(cards);
      toast.error("Terjadi kesalahan sistem saat memperbarui urutan.");
    } finally {
      setIsReordering(false);
    }
  };

  const isDragEnabled = !searchQuery.trim() && selectedStatus === "ALL" && !isReordering;

  const handleReorder = async (fromId: number, toId: number) => {
    if (fromId === toId) return;
    const sorted = [...cards].sort((a, b) => a.order - b.order);
    const fromIndex = sorted.findIndex((c) => c.id === fromId);
    const toIndex = sorted.findIndex((c) => c.id === toId);
    if (fromIndex === -1 || toIndex === -1) return;

    const previousCards = [...cards];
    const list = [...sorted];
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);

    const normalized = list.map((item, idx) => ({
      ...item,
      order: idx + 1,
    }));

    setCards(normalized);
    setIsReordering(true);

    try {
      const payload = normalized.map((c) => ({ id: c.id, order: c.order }));
      const res = await reorderExploreCardsAction(payload);
      if (res.success) {
        toast.success("Urutan kartu berhasil diperbarui.");
      } else {
        setCards(previousCards);
        toast.error(res.error || "Gagal memperbarui urutan kartu.");
      }
    } catch {
      setCards(previousCards);
      toast.error("Terjadi kesalahan sistem saat memperbarui urutan.");
    } finally {
      setIsReordering(false);
    }
  };

  const handleDragStart = (e: React.DragEvent, id: number) => {
    if (!isDragEnabled) return;
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(id));
  };

  const handleDragOver = (e: React.DragEvent, id: number) => {
    if (!isDragEnabled) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverId !== id) {
      setDragOverId(id);
    }
  };

  const handleDrop = (e: React.DragEvent, toId: number) => {
    if (!isDragEnabled) return;
    e.preventDefault();
    if (draggedId !== null && draggedId !== toId) {
      handleReorder(draggedId, toId);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleSeedDefaults = async () => {
    setIsSeeding(true);
    try {
      const res = await seedDefaultExploreCardsAction();
      if (res.success) {
        if (res.cards && res.cards.length > 0) {
          setCards(res.cards);
        } else {
          router.refresh();
        }
        toast.success("6 Kartu default beranda berhasil diinisialisasi!");
      } else {
        toast.error(res.error || "Gagal memuat kartu default.");
      }
    } catch {
      toast.error("Terjadi kesalahan saat memuat kartu default.");
    } finally {
      setIsSeeding(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedStatus("ALL");
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto pb-12">
      {/* Unified Admin Page Header */}
      <AdminPageHeader
        category="BERANDA &amp; NAVIGASI"
        badgeText="Tampil di Homepage"
        title="Kartu Eksplorasi Modular Beranda"
        subtitle="Kelola judul, rute, deskripsi dwibahasa, dan gaya kartu 3D bento di halaman beranda portofolio."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>Lihat Publik</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>

            {cards.length === 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSeedDefaults}
                isLoading={isSeeding}
                leftIcon={<DownloadCloud className="w-4 h-4 text-sky-500" />}
              >
                Muat 6 Kartu Default
              </Button>
            )}

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleOpenCreate}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Tambah Kartu
            </Button>
          </div>
        }
      />

      {/* KPI Stats Cards */}
      <ExploreStatsCards cards={cards} />

      {/* Search & Status Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input using UI library with built-in leftIcon & rightIcon */}
          <div className="flex-1 max-w-md">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, rute, deskripsi, atau badge..."
              leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
              rightIcon={
                searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Bersihkan pencarian"
                    className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : undefined
              }
            />
          </div>

          {/* Standard Status TabSwitcher & View Mode Toggle */}
          <div className="self-start sm:self-auto flex items-center gap-2.5 flex-wrap">
            <TabSwitcher<StatusFilter>
              tabs={[
                { id: "ALL", label: `Semua (${cards.length})` },
                { id: "ACTIVE", label: `Aktif (${cards.filter((c) => c.isActive).length})` },
                { id: "DRAFT", label: `Draft (${cards.filter((c) => !c.isActive).length})` },
              ]}
              activeTab={selectedStatus}
              onChange={setSelectedStatus}
              size="sm"
            />

            <div className="flex items-center p-1 bg-zinc-100 dark:bg-[#202024] border border-zinc-200 dark:border-zinc-800 rounded-xl shrink-0">
              <Tooltip content="Tampilan Grid Kartu" side="top">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Tampilan Grid Kartu"
                  className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-[#2e2e33] text-zinc-900 dark:text-white shadow-xs"
                      : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </Tooltip>
              <Tooltip content="Tampilan Tabel / Daftar" side="top">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="Tampilan Tabel / Daftar"
                  className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                    viewMode === "list"
                      ? "bg-white dark:bg-[#2e2e33] text-zinc-900 dark:text-white shadow-xs"
                      : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Quick Selection Toolbar Strip */}
        {filteredCards.length > 0 && (
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5 flex-wrap">
              <span>Menampilkan</span>
              <span className="font-semibold text-zinc-900 dark:text-white">
                {filteredCards.length}
              </span>
              <span>dari total</span>
              <span className="font-semibold text-zinc-900 dark:text-white">
                {cards.length}
              </span>
              <span>kartu eksplorasi</span>
            </span>

            <div className="flex items-center gap-2.5">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white select-none transition-colors">
                <AdminTableCheckbox
                  checked={Boolean(isAllSelected)}
                  onChange={handleSelectAll}
                  ariaLabel={isAllSelected ? "Batalkan Pilihan" : "Pilih Semua di Halaman Ini"}
                />
                <span>{isAllSelected ? "Batalkan Pilihan" : "Pilih Semua di Halaman Ini"}</span>
              </label>
              {selectedIds.length > 0 && (
                <Badge variant="burgundy" size="sm">
                  {selectedIds.length} dipilih
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Cards Grid Content */}
      {cards.length === 0 ? (
        <AdminEmptyState
          icon={<Compass className="w-6 h-6 text-sky-500" />}
          title="Belum ada kartu eksplorasi"
          description="Inisialisasi otomatis dengan 6 kartu modular default untuk grid bento 3D halaman beranda."
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSeedDefaults}
              isLoading={isSeeding}
              leftIcon={<Sparkles className="w-4 h-4 text-amber-500" />}
            >
              Inisialisasi 6 Kartu Default
            </Button>
          }
        />
      ) : filteredCards.length === 0 ? (
        <AdminEmptyState
          icon={<Search className="w-6 h-6 text-zinc-400" />}
          title="Tidak ada kartu ditemukan"
          description={`Tidak ada kartu eksplorasi yang sesuai dengan kata kunci "${searchQuery}" atau filter status yang dipilih.`}
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              leftIcon={<X className="w-4 h-4" />}
            >
              Reset Pencarian &amp; Filter
            </Button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCards.map((card, index) => {
            const Icon = getIconComponent(card.iconName);
            const isDragging = draggedId === card.id;
            const isDragTarget = dragOverId === card.id;

            return (
              <div
                key={card.id}
                draggable={isDragEnabled}
                onDragStart={(e) => handleDragStart(e, card.id)}
                onDragOver={(e) => handleDragOver(e, card.id)}
                onDragLeave={() => {
                  if (dragOverId === card.id) setDragOverId(null);
                }}
                onDrop={(e) => handleDrop(e, card.id)}
                onDragEnd={handleDragEnd}
                className={`p-5 rounded-2xl bg-white dark:bg-[#111216] border transition-all duration-200 flex flex-col justify-between ${
                  isDragging
                    ? "opacity-35 scale-[0.98] border-[#800020] shadow-md ring-2 ring-[#800020]/20"
                    : isDragTarget
                    ? "border-[#800020] ring-2 ring-[#800020]/50 bg-[#800020]/5 dark:bg-[#800020]/10 scale-[1.01]"
                    : card.isActive
                    ? "border-zinc-200 dark:border-zinc-800/80 shadow-xs hover:border-[#800020]/50"
                    : "border-zinc-200/50 dark:border-zinc-800/40 opacity-75"
                }`}
              >
                <div>
                  {/* Top Bar: Drag Handle, Icon, Badge, Order, Active Switch */}
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex items-center gap-2.5">
                      {/* Drag Handle */}
                      {isDragEnabled ? (
                        <Tooltip content="Tahan &amp; seret untuk mengatur urutan" side="top">
                          <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, card.id)}
                            className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-grab active:cursor-grabbing hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                            aria-label="Tahan &amp; seret untuk mengatur urutan"
                          >
                            <GripVertical className="w-4 h-4 opacity-60 hover:opacity-100" />
                          </div>
                        </Tooltip>
                      ) : (
                        <div className="p-1 text-zinc-300 dark:text-zinc-700 opacity-30">
                          <GripVertical className="w-4 h-4" />
                        </div>
                      )}

                      <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-mono text-[11px] text-zinc-400 font-medium">
                          Urutan #{String(card.order).padStart(2, "0")}
                        </span>
                        {card.badgeText && (
                          <Badge variant="zinc" size="sm" className="mt-0.5">
                            {card.badgeText}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            card.isActive ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        />
                        <span
                          className={
                            card.isActive
                              ? "text-emerald-600 dark:text-emerald-400 font-medium"
                              : "text-amber-600 dark:text-amber-400 font-medium"
                          }
                        >
                          {card.isActive ? "Aktif" : "Draft"}
                        </span>
                      </span>
                      <Switch
                        checked={card.isActive}
                        onChange={() => handleToggleActive(card.id)}
                        color="primary"
                        size="sm"
                        aria-label={
                          card.isActive
                            ? "Nonaktifkan kartu di beranda"
                            : "Aktifkan kartu di beranda"
                        }
                      />
                    </div>
                  </div>

                  {/* Title & Route */}
                  <h3 className="font-bold text-base text-zinc-900 dark:text-white">
                    {card.title}
                  </h3>
                  {card.titleId && (
                    <p className="text-xs text-sky-600 dark:text-sky-400 font-medium mt-0.5">
                      {card.titleId}
                    </p>
                  )}

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-mono text-zinc-600 dark:text-zinc-400 mt-2 border border-zinc-200/60 dark:border-zinc-700/60">
                    <ExternalLink className="w-3 h-3 text-zinc-400 shrink-0" />
                    <span>{card.href}</span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-3 line-clamp-3 leading-relaxed">
                    {stripHtml(card.description)}
                  </p>
                </div>

                {/* Footer Actions & Reordering */}
                <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                  {/* Reorder Buttons (Accessible keyboard & touch fallback) */}
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(card.id, "up")}
                      disabled={index === 0 || isReordering}
                      aria-label={`Pindahkan urutan kartu "${card.title}" ke atas`}
                      title="Pindahkan ke atas"
                      className="p-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(card.id, "down")}
                      disabled={index === filteredCards.length - 1 || isReordering}
                      aria-label={`Pindahkan urutan kartu "${card.title}" ke bawah`}
                      title="Pindahkan ke bawah"
                      className="p-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Edit & Delete Action Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(card)}
                      aria-label={`Edit kartu eksplorasi: ${card.title}`}
                      title="Edit Kartu"
                      className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCandidate(card)}
                      aria-label={`Hapus kartu eksplorasi: ${card.title}`}
                      title="Hapus Kartu"
                      className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-rose-500/10 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-700/60 flex items-center"
                      title={`Pilih ${card.title}`}
                    >
                      <AdminTableCheckbox
                        checked={selectedIds.includes(card.id)}
                        onChange={(checked) => handleSelectRow(card.id, checked)}
                        ariaLabel={`Pilih kartu ${card.title}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List / Table View */
        <div className="rounded-2xl bg-white dark:bg-[#111216] border border-zinc-200 dark:border-zinc-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto w-full table-scrollbar">
            <table className="w-full text-left text-xs min-w-[760px]">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/75 dark:bg-zinc-900/50 text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
                  <th className="py-3 px-3 w-10 text-center">
                    <div className="flex items-center justify-center">
                      <AdminTableCheckbox
                        checked={isAllSelected}
                        indeterminate={selectedIds.length > 0 && !isAllSelected}
                        onChange={handleSelectAll}
                        ariaLabel="Pilih semua di halaman ini"
                      />
                    </div>
                  </th>
                  <th className="py-3 px-3 w-10 text-center" aria-label="Drag Handle" />
                  <th className="py-3 px-3 w-16 text-center">Urutan</th>
                  <th className="py-3 px-4">Ikon &amp; Kartu Eksplorasi</th>
                  <th className="py-3 px-4">Tautan Rute</th>
                  <th className="py-3 px-4">Deskripsi</th>
                  <th className="py-3 px-4 w-32 text-center">Status</th>
                  <th className="py-3 px-4 w-36 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-sans">
                {filteredCards.map((card, index) => {
                  const Icon = getIconComponent(card.iconName);
                  const isDragging = draggedId === card.id;
                  const isDragTarget = dragOverId === card.id;

                  return (
                    <tr
                      key={card.id}
                      draggable={isDragEnabled}
                      onDragStart={(e) => handleDragStart(e, card.id)}
                      onDragOver={(e) => handleDragOver(e, card.id)}
                      onDragLeave={() => {
                        if (dragOverId === card.id) setDragOverId(null);
                      }}
                      onDrop={(e) => handleDrop(e, card.id)}
                      onDragEnd={handleDragEnd}
                      className={`transition-colors ${
                        isDragging
                          ? "opacity-35 bg-[#800020]/10 scale-[0.99]"
                          : isDragTarget
                          ? "bg-[#800020]/10 border-y-2 border-[#800020]"
                          : "hover:bg-zinc-50/80 dark:hover:bg-[#18181b]/60"
                      }`}
                    >
                      {/* Selection Checkbox */}
                      <td
                        onClick={(e) => e.stopPropagation()}
                        className="py-3.5 px-3 text-center shrink-0"
                      >
                        <div className="flex items-center justify-center">
                          <AdminTableCheckbox
                            checked={selectedIds.includes(card.id)}
                            onChange={(checked) => handleSelectRow(card.id, checked)}
                            ariaLabel={`Pilih kartu ${card.title}`}
                          />
                        </div>
                      </td>

                      {/* Drag Handle */}
                      <td className="py-3.5 px-2 text-center text-zinc-400">
                        {isDragEnabled ? (
                          <Tooltip content="Tahan &amp; geser untuk mengatur urutan" side="right">
                            <div className="flex items-center justify-center p-1 rounded-md hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 cursor-grab active:cursor-grabbing transition-transform active:scale-95">
                              <GripVertical className="w-4 h-4 opacity-60 hover:opacity-100" />
                            </div>
                          </Tooltip>
                        ) : (
                          <div className="w-4 h-4 mx-auto opacity-20">
                            <GripVertical className="w-4 h-4" />
                          </div>
                        )}
                      </td>

                      {/* Order Number */}
                      <td className="py-3.5 px-3 text-center font-mono text-zinc-400 font-medium">
                        #{String(card.order).padStart(2, "0")}
                      </td>

                      {/* Icon & Title */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-zinc-900 dark:text-white truncate">
                                {card.title}
                              </span>
                              {card.badgeText && (
                                <Badge variant="zinc" size="sm">
                                  {card.badgeText}
                                </Badge>
                              )}
                            </div>
                            {card.titleId && (
                              <span className="text-[11px] text-sky-600 dark:text-sky-400 font-medium truncate">
                                {card.titleId}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Route */}
                      <td className="py-3.5 px-4 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60">
                          <ExternalLink className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span>{card.href}</span>
                        </div>
                      </td>

                      {/* Description */}
                      <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 max-w-xs">
                        <p className="line-clamp-2 leading-relaxed text-[11px]">
                          {stripHtml(card.description)}
                        </p>
                      </td>

                      {/* Status Switch */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center justify-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                card.isActive ? "bg-emerald-500" : "bg-amber-500"
                              }`}
                            />
                            <span
                              className={
                                card.isActive
                                  ? "text-emerald-600 dark:text-emerald-400 font-medium"
                                  : "text-amber-600 dark:text-amber-400 font-medium"
                              }
                            >
                              {card.isActive ? "Aktif" : "Draft"}
                            </span>
                          </span>
                          <Switch
                            checked={card.isActive}
                            onChange={() => handleToggleActive(card.id)}
                            color="primary"
                            size="sm"
                            aria-label={card.isActive ? "Nonaktifkan kartu" : "Aktifkan kartu"}
                          />
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(card.id, "up")}
                            disabled={index === 0 || isReordering}
                            aria-label={`Pindahkan urutan kartu "${card.title}" ke atas`}
                            title="Pindahkan ke atas"
                            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(card.id, "down")}
                            disabled={index === filteredCards.length - 1 || isReordering}
                            aria-label={`Pindahkan urutan kartu "${card.title}" ke bawah`}
                            title="Pindahkan ke bawah"
                            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          <div className="w-px h-3.5 bg-zinc-200 dark:bg-zinc-800 mx-1" />

                          <button
                            type="button"
                            onClick={() => handleOpenEdit(card)}
                            aria-label={`Edit kartu: ${card.title}`}
                            title="Edit Kartu"
                            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteCandidate(card)}
                            aria-label={`Hapus kartu: ${card.title}`}
                            title="Hapus Kartu"
                            className="p-1.5 rounded-md text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Edit/Create with Bilingual AI Translate */}
      <ExploreCardFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        card={selectedCard}
        onSave={handleSave}
      />

      {/* Confirm Deletion Dialog */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleDeleteConfirm}
        title="Hapus Kartu Eksplorasi"
        description={
          deleteCandidate ? (
            <span>
              Apakah Anda yakin ingin menghapus kartu{" "}
              <strong className="text-zinc-900 dark:text-white">
                &ldquo;{deleteCandidate.title}&rdquo;
              </strong>
              ? Kartu ini tidak akan lagi ditampilkan pada grid navigasi modular beranda.
            </span>
          ) : (
            ""
          )
        }
        confirmText="Hapus Sekarang"
        cancelText="Batal"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Floating Action Bar for Bulk Selection */}
      {selectedIds.length > 0 && (
        <AdminFloatingBar
          show={true}
          status="changed"
          message={`${selectedIds.length} kartu dipilih`}
          description="Pilih tindakan massal untuk kartu eksplorasi yang ditandai"
          saveLabel="Hapus Terpilih"
          saveIcon={<Trash2 className="w-4 h-4" />}
          onSave={() => setBulkDeleteDialogOpen(true)}
          isLoading={isPending}
          onCancel={() => setSelectedIds([])}
          cancelLabel="Batalkan Pilihan"
          enableKeyboardShortcut={false}
          extraActions={
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleBulkToggleActive(true)}
                disabled={isPending}
                leftIcon={<Eye className="w-3.5 h-3.5 text-emerald-500" />}
              >
                Aktifkan
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleBulkToggleActive(false)}
                disabled={isPending}
                leftIcon={<EyeOff className="w-3.5 h-3.5 text-zinc-400" />}
              >
                Jadikan Draft
              </Button>
            </div>
          }
        />
      )}

      {/* Bulk Delete Confirm Dialog */}
      <ConfirmDialog
        isOpen={bulkDeleteDialogOpen}
        onClose={() => setBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={`Hapus ${selectedIds.length} Kartu Terpilih?`}
        description={
          <span>
            Apakah Anda yakin ingin menghapus {selectedIds.length} kartu eksplorasi terpilih?
            Tindakan ini permanen dan kartu tidak akan lagi tampil di grid beranda.
          </span>
        }
        confirmText="Ya, Hapus Semua Terpilih"
        cancelText="Batal"
        variant="danger"
        isLoading={isPending}
      />
    </div>
  );
}

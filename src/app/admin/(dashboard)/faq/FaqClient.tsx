"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  HelpCircle,
  Plus,
  Edit2,
  Trash2,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Sparkles,
  DownloadCloud,
  Search,
  X,
  Layers,
  Filter,
  Clock,
  GripVertical,
  LayoutGrid,
  List,
  ExternalLink,
} from "lucide-react";
import {
  AdminPageHeader,
  AdminEmptyState,
  TabSwitcher,
  AdminFloatingBar,
  AdminTableCheckbox,
} from "@/components/admin";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Tooltip } from "@/components/ui/Tooltip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { toast } from "@/components/ui/Toast";
import { stripHtml } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { FaqItemDTO } from "./types";
import { FaqStatsCards } from "./components/FaqStatsCards";
import { FaqFormModal } from "./components/FaqFormModal";
import {
  saveFaqAction,
  deleteFaqAction,
  togglePublishFaqAction,
  reorderFaqsAction,
  seedDefaultFaqsAction,
  seedDefaultPoliciesAction,
  bulkDeleteFaqsAction,
  bulkTogglePublishFaqsAction,
} from "./actions";

export interface FaqClientProps {
  initialFaqs: FaqItemDTO[];
}

type StatusFilter = "ALL" | "PUBLISHED" | "DRAFT";
type FaqSectionTab = "ACCORDION" | "POLICIES";

export function FaqClient({ initialFaqs }: FaqClientProps) {
  const router = useRouter();
  const [faqs, setFaqs] = useState<FaqItemDTO[]>(initialFaqs);

  // Active section tab: Tanya Jawab Akordeon vs Kartu Panduan & SLA
  const [activeSectionTab, setActiveSectionTab] = useState<FaqSectionTab>("ACCORDION");

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 250);
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  // Drag & Drop arrange state
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  // Interaction & Dialog state
  const [selectedFaq, setSelectedFaq] = useState<FaqItemDTO | null>(null);
  const [defaultFormCategory, setDefaultFormCategory] = useState<string>("Collaboration");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState<FaqItemDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isSeedingPolicies, setIsSeedingPolicies] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isBulkStatusChanging, setIsBulkStatusChanging] = useState(false);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);

  // Sync with initialFaqs if updated externally
  React.useEffect(() => {
    setFaqs(initialFaqs);
  }, [initialFaqs]);

  // Partition FAQs into Accordion items and Policy cards
  const accordionFaqs = useMemo(
    () => faqs.filter((f) => (f.category || "").toLowerCase() !== "policy"),
    [faqs]
  );

  const policyFaqs = useMemo(
    () => faqs.filter((f) => (f.category || "").toLowerCase() === "policy"),
    [faqs]
  );

  const currentTabFaqs = useMemo(
    () => (activeSectionTab === "ACCORDION" ? accordionFaqs : policyFaqs),
    [activeSectionTab, accordionFaqs, policyFaqs]
  );

  // Derive unique categories for current tab
  const categories = useMemo(() => {
    const set = new Set<string>();
    currentTabFaqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [currentTabFaqs]);

  // Filtered & Searched FAQs for the active tab
  const filteredFaqs = useMemo(() => {
    return currentTabFaqs.filter((faq) => {
      // Category filter (only relevant if more than 1 category exists)
      if (
        activeSectionTab === "ACCORDION" &&
        selectedCategory !== "ALL" &&
        faq.category !== selectedCategory
      ) {
        return false;
      }

      // Status filter
      if (selectedStatus === "PUBLISHED" && !faq.isPublished) {
        return false;
      }
      if (selectedStatus === "DRAFT" && faq.isPublished) {
        return false;
      }

      // Keyword search
      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase().trim();
        const qEn = faq.question?.toLowerCase() || "";
        const qId = faq.questionId?.toLowerCase() || "";
        const aEn = faq.answer?.toLowerCase() || "";
        const aId = faq.answerId?.toLowerCase() || "";
        const cat = faq.category?.toLowerCase() || "";

        return (
          qEn.includes(query) ||
          qId.includes(query) ||
          aEn.includes(query) ||
          aId.includes(query) ||
          cat.includes(query)
        );
      }

      return true;
    });
  }, [currentTabFaqs, activeSectionTab, selectedCategory, selectedStatus, debouncedSearch]);

  const handleOpenCreate = (categoryPreset?: string) => {
    setSelectedFaq(null);
    setDefaultFormCategory(
      categoryPreset || (activeSectionTab === "POLICIES" ? "Policy" : "Collaboration")
    );
    setIsFormOpen(true);
  };

  const handleOpenEdit = (faq: FaqItemDTO) => {
    setSelectedFaq(faq);
    setDefaultFormCategory(
      faq.category || (activeSectionTab === "POLICIES" ? "Policy" : "General")
    );
    setIsFormOpen(true);
  };

  const handleSave = async (formData: FormData) => {
    const res = await saveFaqAction(formData);
    if (res.success && res.faq) {
      const saved = res.faq;
      setFaqs((prev) => {
        const exists = prev.some((f) => f.id === saved.id);
        if (exists) {
          return prev
            .map((f) => (f.id === saved.id ? saved : f))
            .sort((a, b) => a.order - b.order);
        }
        return [...prev, saved].sort((a, b) => a.order - b.order);
      });
      const isPolicy = (saved.category || "").toLowerCase() === "policy";
      toast.success(
        formData.get("id")
          ? isPolicy
            ? "Kartu panduan berhasil diperbarui."
            : "Pertanyaan FAQ berhasil diperbarui."
          : isPolicy
          ? "Kartu panduan baru berhasil ditambahkan."
          : "Pertanyaan FAQ baru berhasil ditambahkan."
      );
    } else {
      toast.error(res.error || "Gagal menyimpan item FAQ.");
    }
    return res;
  };

  const handleTogglePublish = async (id: number) => {
    const target = faqs.find((f) => f.id === id);
    if (!target) return;
    const newStatus = !target.isPublished;
    const isPolicy = (target.category || "").toLowerCase() === "policy";

    // Optimistic state update
    setFaqs((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isPublished: newStatus } : f))
    );

    const res = await togglePublishFaqAction(id);
    if (res.success) {
      toast.success(
        newStatus
          ? isPolicy
            ? "Panduan berhasil diterbitkan ke publik."
            : "Pertanyaan FAQ berhasil diterbitkan ke publik."
          : isPolicy
          ? "Panduan dialihkan ke draft."
          : "Pertanyaan FAQ dialihkan ke draft."
      );
    } else {
      // Revert optimistic state
      setFaqs((prev) =>
        prev.map((f) => (f.id === id ? { ...f, isPublished: !newStatus } : f))
      );
      toast.error(res.error || "Gagal mengubah status publikasi.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;
    setIsDeleting(true);
    try {
      const res = await deleteFaqAction(deleteCandidate.id);
      if (res.success) {
        setFaqs((prev) => prev.filter((f) => f.id !== deleteCandidate.id));
        const isPolicy = (deleteCandidate.category || "").toLowerCase() === "policy";
        toast.success(
          isPolicy
            ? "Kartu panduan berhasil dihapus."
            : "Pertanyaan FAQ berhasil dihapus."
        );
        setDeleteCandidate(null);
      } else {
        toast.error(res.error || "Gagal menghapus item.");
      }
    } catch {
      toast.error("Terjadi kesalahan sistem saat menghapus item.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMoveOrder = async (id: number, direction: "up" | "down") => {
    const sorted = [...currentTabFaqs].sort((a, b) => a.order - b.order);
    const currIndex = sorted.findIndex((f) => f.id === id);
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

    // Update state maintaining other tab's items
    setFaqs((prev) =>
      prev.map((item) => {
        const found = normalized.find((n) => n.id === item.id);
        return found || item;
      })
    );
    setIsReordering(true);

    try {
      const payload = normalized.map((f) => ({ id: f.id, order: f.order }));
      const res = await reorderFaqsAction(payload);
      if (res.success) {
        toast.success("Urutan berhasil disinkronisasi.");
      } else {
        setFaqs(faqs); // revert on failure
        toast.error(res.error || "Gagal memperbarui urutan.");
      }
    } catch {
      setFaqs(faqs);
      toast.error("Terjadi kesalahan sistem saat memperbarui urutan.");
    } finally {
      setIsReordering(false);
    }
  };

  const isDragEnabled =
    !searchQuery.trim() &&
    selectedStatus === "ALL" &&
    selectedCategory === "ALL" &&
    !isReordering;

  const handleReorder = async (fromId: number, toId: number) => {
    if (fromId === toId) return;
    const fromIndex = currentTabFaqs.findIndex((f) => f.id === fromId);
    const toIndex = currentTabFaqs.findIndex((f) => f.id === toId);
    if (fromIndex === -1 || toIndex === -1) return;

    const previousFaqs = [...faqs];
    const list = [...currentTabFaqs];
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);

    const normalized = list.map((item, idx) => ({
      ...item,
      order: idx + 1,
    }));

    setFaqs((prev) =>
      prev.map((item) => {
        const found = normalized.find((n) => n.id === item.id);
        return found || item;
      })
    );
    setIsReordering(true);

    try {
      const payload = normalized.map((f) => ({ id: f.id, order: f.order }));
      const res = await reorderFaqsAction(payload);
      if (res.success) {
        toast.success("Urutan berhasil diperbarui.");
      } else {
        setFaqs(previousFaqs);
        toast.error(res.error || "Gagal memperbarui urutan.");
      }
    } catch {
      setFaqs(previousFaqs);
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
      const res = await seedDefaultFaqsAction();
      if (res.success) {
        if (res.faqs && res.faqs.length > 0) {
          setFaqs((prev) => {
            const policies = prev.filter(
              (f) => (f.category || "").toLowerCase() === "policy"
            );
            return [...res.faqs!, ...policies].sort((a, b) => a.order - b.order);
          });
        } else {
          router.refresh();
        }
        toast.success("6 FAQ standar kolaborasi berhasil diinisialisasi!");
      } else {
        toast.error(res.error || "Gagal memuat FAQ default.");
      }
    } catch {
      toast.error("Terjadi kesalahan saat memuat FAQ default.");
    } finally {
      setIsSeeding(false);
    }
  };

  const handleSeedPolicies = async () => {
    setIsSeedingPolicies(true);
    try {
      const res = await seedDefaultPoliciesAction();
      if (res.success) {
        if (res.items && res.items.length > 0) {
          setFaqs((prev) => {
            const nonPolicies = prev.filter(
              (f) => (f.category || "").toLowerCase() !== "policy"
            );
            return [...nonPolicies, ...res.items!].sort((a, b) => a.order - b.order);
          });
        } else {
          router.refresh();
        }
        toast.success("4 kartu panduan kolaborasi berhasil diinisialisasi ke database!");
      } else {
        toast.error(res.error || "Gagal memuat panduan default.");
      }
    } catch {
      toast.error("Terjadi kesalahan saat memuat panduan default.");
    } finally {
      setIsSeedingPolicies(false);
    }
  };

  const handleToggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredFaqs.length && filteredFaqs.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredFaqs.map((f) => f.id)));
    }
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setIsBulkDeleting(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await bulkDeleteFaqsAction(ids);
      if (res.success) {
        setFaqs((prev) => prev.filter((f) => !selectedIds.has(f.id)));
        toast.success(`${res.deletedCount ?? ids.length} item FAQ berhasil dihapus.`);
        setSelectedIds(new Set());
        setShowBulkDeleteConfirm(false);
      } else {
        toast.error(res.error || "Gagal menghapus item terpilih.");
      }
    } catch {
      toast.error("Terjadi kesalahan saat menghapus item terpilih.");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const handleBulkTogglePublish = async (isPublished: boolean) => {
    if (selectedIds.size === 0) return;
    setIsBulkStatusChanging(true);
    try {
      const ids = Array.from(selectedIds);
      const res = await bulkTogglePublishFaqsAction(ids, isPublished);
      if (res.success) {
        setFaqs((prev) =>
          prev.map((f) => (selectedIds.has(f.id) ? { ...f, isPublished } : f))
        );
        toast.success(
          isPublished
            ? `${ids.length} item FAQ berhasil diterbitkan.`
            : `${ids.length} item FAQ berhasil dijadikan draft.`
        );
        setSelectedIds(new Set());
      } else {
        toast.error(res.error || "Gagal memperbarui status publikasi FAQ.");
      }
    } catch {
      toast.error("Terjadi kesalahan saat mengubah status publikasi.");
    } finally {
      setIsBulkStatusChanging(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setSelectedStatus("ALL");
    setSelectedIds(new Set());
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto pb-12">
      {/* Unified Admin Page Header */}
      <AdminPageHeader
        category="KONTEN &amp; FAQ"
        badgeText="Tampil di /contact"
        title={
          activeSectionTab === "POLICIES"
            ? "Kartu Panduan & SLA Layanan"
            : "Tanya Jawab Akordeon (FAQ)"
        }
        subtitle={
          activeSectionTab === "POLICIES"
            ? "Kelola 4 kartu geser ekspektasi SLA, NDA, format penjajakan awal, dan brief komunikasi yang tampil di slider atas halaman kontak."
            : "Kelola pertanyaan dan jawaban dwibahasa untuk akordeon kapabilitas dan kolaborasi di bagian bawah halaman kontak."
        }
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <a
              href="/contact#faq"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 hover:bg-zinc-200 dark:bg-[#1f1f23] dark:hover:bg-[#27272a] border border-zinc-200 dark:border-white/10 transition-colors"
            >
              <span>Lihat Publik</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>

            {activeSectionTab === "POLICIES" ? (
              <>
                {policyFaqs.length === 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSeedPolicies}
                    isLoading={isSeedingPolicies}
                    leftIcon={<DownloadCloud className="w-4 h-4 text-sky-500" />}
                  >
                    Inisialisasi 4 Panduan Default
                  </Button>
                )}
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenCreate("Policy")}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Tambah Panduan
                </Button>
              </>
            ) : (
              <>
                {accordionFaqs.length === 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSeedDefaults}
                    isLoading={isSeeding}
                    leftIcon={<DownloadCloud className="w-4 h-4 text-sky-500" />}
                  >
                    Muat 6 FAQ Default
                  </Button>
                )}
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenCreate("Collaboration")}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Tambah FAQ
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Module Sub-tabs: Akordeon vs Kartu Panduan Slider via TabSwitcher */}
      <div className="pb-1">
        <TabSwitcher<FaqSectionTab>
          tabs={[
            {
              id: "ACCORDION",
              label: "Tanya Jawab Akordeon",
              icon: <HelpCircle className="w-4 h-4" />,
              badge: accordionFaqs.length,
            },
            {
              id: "POLICIES",
              label: "Kartu Panduan & SLA Slider",
              icon: <Clock className="w-4 h-4" />,
              badge: policyFaqs.length,
            },
          ]}
          activeTab={activeSectionTab}
          onChange={(tab) => {
            setActiveSectionTab(tab);
            setSelectedCategory("ALL");
            setSelectedIds(new Set());
          }}
          size="md"
        />
      </div>

      {/* KPI Stats Cards */}
      <FaqStatsCards
        faqs={currentTabFaqs}
        categoriesCount={categories.length}
      />

      {/* Helpful banner for Policies tab */}
      {activeSectionTab === "POLICIES" && policyFaqs.length > 0 && (
        <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-[#0c1f30] border border-sky-200 dark:border-sky-900/50 flex items-center justify-between text-xs text-sky-900 dark:text-sky-200 gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>
              Kartu panduan di bawah ini ditampilkan sebagai <strong>carousel/slider kartu geser</strong> di halaman <code>/contact</code>. Anda dapat mengubah judul, deskripsi dwibahasa, atau menonaktifkannya kapan saja.
            </span>
          </div>
        </div>
      )}

      {/* Search, Status & Category Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Keyword Search Input using UI library with built-in leftIcon & rightIcon */}
          <div className="flex-1 max-w-md">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeSectionTab === "POLICIES"
                  ? "Cari kartu panduan, deskripsi SLA..."
                  : "Cari pertanyaan, jawaban, atau kategori..."
              }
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

          {/* Status Tabs via TabSwitcher & View Mode Toggle */}
          <div className="self-start sm:self-auto flex items-center gap-2.5 flex-wrap">
            <TabSwitcher<StatusFilter>
              tabs={[
                { id: "ALL", label: `Semua (${currentTabFaqs.length})` },
                { id: "PUBLISHED", label: `Terbit (${currentTabFaqs.filter((f) => f.isPublished).length})` },
                { id: "DRAFT", label: `Draft (${currentTabFaqs.filter((f) => !f.isPublished).length})` },
              ]}
              activeTab={selectedStatus}
              onChange={setSelectedStatus}
              size="sm"
            />

            <div className="flex items-center p-1 bg-zinc-100 dark:bg-[#202024] border border-zinc-200 dark:border-zinc-800 rounded-xl shrink-0">
              <Tooltip content="Tampilan Daftar Akordeon" side="top">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="Tampilan Daftar Akordeon"
                  className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                    viewMode === "list"
                      ? "bg-white dark:bg-[#2e2e33] text-zinc-900 dark:text-white shadow-xs"
                      : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </Tooltip>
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
            </div>
          </div>
        </div>

        {/* Category Chips Bar (Only on Accordion tab if categories > 1) */}
        {activeSectionTab === "ACCORDION" && categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
            <span className="text-[11px] font-mono text-zinc-400 uppercase mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span>Topik:</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer min-h-[36px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                selectedCategory === "ALL"
                  ? "bg-[#800020] text-white font-semibold shadow-xs"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              Semua Topik
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer min-h-[36px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                  selectedCategory === cat
                    ? "bg-[#800020] text-white font-semibold shadow-xs"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                {cat} ({currentTabFaqs.filter((f) => f.category === cat).length})
              </button>
            ))}
          </div>
        )}

        {/* Quick Selection Strip */}
        {filteredFaqs.length > 0 && (
          <div className="flex items-center justify-between px-3 py-2 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 text-xs">
            <div className="flex items-center gap-2">
              <AdminTableCheckbox
                checked={
                  filteredFaqs.length > 0 &&
                  filteredFaqs.every((f) => selectedIds.has(f.id))
                }
                indeterminate={
                  filteredFaqs.some((f) => selectedIds.has(f.id)) &&
                  !filteredFaqs.every((f) => selectedIds.has(f.id))
                }
                onChange={handleSelectAll}
                aria-label="Pilih semua item FAQ"
              />
              <span className="text-zinc-600 dark:text-zinc-400 font-medium">
                Pilih Semua ({filteredFaqs.length})
              </span>
            </div>
            {selectedIds.size > 0 && (
              <div className="flex items-center gap-2">
                <Badge variant="burgundy" size="sm">
                  {selectedIds.size} dipilih
                </Badge>
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 underline font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] rounded"
                >
                  Batalkan Pilihan
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* List Content */}
      {currentTabFaqs.length === 0 ? (
        activeSectionTab === "POLICIES" ? (
          <AdminEmptyState
            icon={<Clock className="w-6 h-6 text-sky-500" />}
            title="Belum ada data Panduan & SLA di Database"
            description="Saat ini website publik (/contact) menampilkan 4 kartu bawaan hardcoded: SLA Respons 24 Jam, Format Penjajakan Awal, Kerahasiaan NDA, dan Kesiapan Informasi. Inisialisasi ke database sekarang agar Anda dapat mengedit judul, teks, dan status tampilannya."
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSeedPolicies}
                isLoading={isSeedingPolicies}
                leftIcon={<Sparkles className="w-4 h-4 text-amber-500" />}
              >
                Inisialisasi 4 Panduan Default ke Database
              </Button>
            }
          />
        ) : (
          <AdminEmptyState
            icon={<HelpCircle className="w-6 h-6 text-sky-500" />}
            title="Belum ada data FAQ di Database"
            description="Inisialisasi otomatis dengan 6 pertanyaan & jawaban standar kolaborasi dan rekrutmen untuk akordeon halaman kontak publik."
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSeedDefaults}
                isLoading={isSeeding}
                leftIcon={<Sparkles className="w-4 h-4 text-amber-500" />}
              >
                Inisialisasi 6 FAQ Standar
              </Button>
            }
          />
        )
      ) : filteredFaqs.length === 0 ? (
        <AdminEmptyState
          icon={<Search className="w-6 h-6 text-zinc-400" />}
          title="Tidak ada item ditemukan"
          description={`Tidak ada item yang sesuai dengan kata kunci "${searchQuery}" atau filter status yang dipilih.`}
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
      ) : viewMode === "list" ? (
        <div className="flex flex-col gap-3">
          {filteredFaqs.map((faq, index) => {
            const isExpanded = expandedId === faq.id;
            const isPolicy = (faq.category || "").toLowerCase() === "policy";
            const isDragging = draggedId === faq.id;
            const isDragTarget = dragOverId === faq.id;

            return (
              <div
                key={faq.id}
                draggable={isDragEnabled}
                onDragStart={(e) => handleDragStart(e, faq.id)}
                onDragOver={(e) => handleDragOver(e, faq.id)}
                onDragLeave={() => {
                  if (dragOverId === faq.id) setDragOverId(null);
                }}
                onDrop={(e) => handleDrop(e, faq.id)}
                onDragEnd={handleDragEnd}
                className={`rounded-2xl bg-white dark:bg-[#111216] border transition-all duration-200 overflow-hidden ${
                  isDragging
                    ? "opacity-35 scale-[0.99] border-[#800020] shadow-sm"
                    : isDragTarget
                    ? "border-[#800020] ring-2 ring-[#800020]/50 bg-[#800020]/5 scale-[1.005]"
                    : faq.isPublished
                    ? "border-zinc-200 dark:border-zinc-800 shadow-xs"
                    : "border-zinc-200/60 dark:border-zinc-800/40 opacity-75"
                }`}
              >
                {/* Header Row */}
                <div className="p-3 sm:p-4.5 flex items-center justify-between gap-3">
                  {/* Semantic Keyboard Accessible Accordion Trigger */}
                  <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                    <div className="shrink-0 flex items-center pr-1">
                      <AdminTableCheckbox
                        checked={selectedIds.has(faq.id)}
                        onChange={() => handleToggleSelect(faq.id)}
                        aria-label={`Pilih item: ${faq.question}`}
                      />
                    </div>

                    {/* Drag Handle */}
                    {isDragEnabled ? (
                      <Tooltip content="Tahan &amp; geser untuk mengatur urutan" side="top">
                        <div
                          draggable
                          onDragStart={(e) => handleDragStart(e, faq.id)}
                          className="p-1 rounded-md text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-grab active:cursor-grabbing hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
                          aria-label="Tahan &amp; geser untuk mengatur urutan"
                        >
                          <GripVertical className="w-4 h-4 opacity-60 hover:opacity-100" />
                        </div>
                      </Tooltip>
                    ) : (
                      <div className="p-1 text-zinc-300 dark:text-zinc-700 opacity-30 shrink-0">
                        <GripVertical className="w-4 h-4" />
                      </div>
                    )}

                    <button
                      type="button"
                      id={`faq-trigger-${faq.id}`}
                      aria-expanded={isExpanded}
                      aria-controls={`faq-answer-${faq.id}`}
                      onClick={() => setExpandedId(isExpanded ? null : faq.id)}
                      className="flex items-center gap-3 sm:gap-3.5 flex-1 min-w-0 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] rounded-xl p-1 transition-colors"
                    >
                      <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500 shrink-0 font-medium">
                        #{String(faq.order).padStart(2, "0")}
                      </span>

                      {faq.category && (
                        <Badge variant="zinc" size="sm" className="shrink-0">
                          {faq.category}
                        </Badge>
                      )}

                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className="text-[9px] font-mono px-1 rounded bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 font-bold shrink-0">
                            ID
                          </span>
                          <h3 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white truncate group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                            {faq.questionId || faq.question}
                          </h3>
                        </div>
                        {faq.question && faq.questionId && (
                          <div className="flex items-center gap-1.5 truncate mt-0.5">
                            <span className="text-[9px] font-mono px-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 font-medium shrink-0">
                              EN
                            </span>
                            <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 truncate">
                              {faq.question}
                            </p>
                          </div>
                        )}
                      </div>
                    </button>
                  </div>

                  {/* Actions & Controls Bar */}
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    {/* Reorder Buttons */}
                    <div className="flex items-center gap-0.5 border-r border-zinc-200 dark:border-zinc-800 pr-2">
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(faq.id, "up")}
                        disabled={index === 0 || isReordering}
                        aria-label={`Pindahkan urutan item "${faq.question}" ke atas`}
                        title="Pindahkan ke atas"
                        className="p-1.5 min-w-[36px] min-h-[36px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(faq.id, "down")}
                        disabled={index === filteredFaqs.length - 1 || isReordering}
                        aria-label={`Pindahkan urutan item "${faq.question}" ke bawah`}
                        title="Pindahkan ke bawah"
                        className="p-1.5 min-w-[36px] min-h-[36px] sm:min-w-[32px] sm:min-h-[32px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Publish Switch with quiet indicator */}
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            faq.isPublished ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        />
                        <span
                          className={
                            faq.isPublished
                              ? "text-emerald-600 dark:text-emerald-400 font-medium hidden md:inline"
                              : "text-amber-600 dark:text-amber-400 font-medium hidden md:inline"
                          }
                        >
                          {faq.isPublished ? "Terbit" : "Draft"}
                        </span>
                      </span>
                      <Switch
                        checked={faq.isPublished}
                        onChange={() => handleTogglePublish(faq.id)}
                        color="primary"
                        size="sm"
                        aria-label={
                          faq.isPublished
                            ? "Nonaktifkan publikasi"
                            : "Terbitkan ke publik"
                        }
                      />
                    </div>

                    {/* Edit & Delete Action Buttons */}
                    <div className="flex items-center gap-1 border-l border-zinc-200 dark:border-zinc-800 pl-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(faq)}
                        aria-label={`Edit item: ${faq.question}`}
                        title={isPolicy ? "Edit Panduan" : "Edit FAQ"}
                        className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteCandidate(faq)}
                        aria-label={`Hapus item: ${faq.question}`}
                        title={isPolicy ? "Hapus Panduan" : "Hapus FAQ"}
                        className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-rose-500/10 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Accordion Chevron Toggle */}
                    <button
                      type="button"
                      aria-label={
                        isExpanded ? "Tutup detail" : "Buka detail"
                      }
                      aria-expanded={isExpanded}
                      aria-controls={`faq-answer-${faq.id}`}
                      onClick={() => setExpandedId(isExpanded ? null : faq.id)}
                      className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] rounded-lg transition-colors"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                  <div
                    id={`faq-answer-${faq.id}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${faq.id}`}
                    className="px-5 pb-5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-col gap-3.5 text-xs bg-zinc-50/50 dark:bg-zinc-900/30"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase font-semibold text-zinc-500 dark:text-zinc-400 block mb-1">
                        {isPolicy ? "Deskripsi (English / Default):" : "Jawaban (English / Default):"}
                      </span>
                      <RichTextContent
                        content={faq.answer}
                        defaultAlign="left"
                        hyphenatePlain={false}
                        className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans"
                      />
                    </div>

                    {stripHtml(faq.answerId).trim() && (
                      <div className="pt-2 border-t border-zinc-200/50 dark:border-zinc-800/50">
                        <span className="font-mono text-[10px] uppercase font-semibold text-sky-600 dark:text-sky-400 block mb-1">
                          {isPolicy ? "Deskripsi (Bahasa Indonesia):" : "Jawaban (Bahasa Indonesia):"}
                        </span>
                        <RichTextContent
                          content={faq.answerId}
                          defaultAlign="left"
                          hyphenatePlain={false}
                          className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFaqs.map((faq, index) => {
            const isPolicy = (faq.category || "").toLowerCase() === "policy";
            const isDragging = draggedId === faq.id;
            const isDragTarget = dragOverId === faq.id;

            return (
              <div
                key={faq.id}
                draggable={isDragEnabled}
                onDragStart={(e) => handleDragStart(e, faq.id)}
                onDragOver={(e) => handleDragOver(e, faq.id)}
                onDragLeave={() => {
                  if (dragOverId === faq.id) setDragOverId(null);
                }}
                onDrop={(e) => handleDrop(e, faq.id)}
                onDragEnd={handleDragEnd}
                className={`p-5 rounded-2xl bg-white dark:bg-[#111216] border transition-all duration-200 flex flex-col justify-between ${
                  isDragging
                    ? "opacity-35 scale-[0.98] border-[#800020] shadow-md ring-2 ring-[#800020]/20"
                    : isDragTarget
                    ? "border-[#800020] ring-2 ring-[#800020]/50 bg-[#800020]/5 dark:bg-[#800020]/10 scale-[1.01]"
                    : faq.isPublished
                    ? "border-zinc-200 dark:border-zinc-800/80 shadow-xs hover:border-[#800020]/50"
                    : "border-zinc-200/50 dark:border-zinc-800/40 opacity-75"
                }`}
              >
                <div>
                  {/* Top Bar: Drag Handle, Order, Category, Active Switch */}
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex items-center gap-2">
                      {isDragEnabled ? (
                        <Tooltip content="Tahan &amp; seret untuk mengatur urutan" side="top">
                          <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, faq.id)}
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

                      <span className="font-mono text-xs text-zinc-400 font-medium">
                        #{String(faq.order).padStart(2, "0")}
                      </span>

                      {faq.category && (
                        <Badge variant="zinc" size="sm">
                          {faq.category}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            faq.isPublished ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        />
                        <span
                          className={
                            faq.isPublished
                              ? "text-emerald-600 dark:text-emerald-400 font-medium"
                              : "text-amber-600 dark:text-amber-400 font-medium"
                          }
                        >
                          {faq.isPublished ? "Terbit" : "Draft"}
                        </span>
                      </span>
                      <Switch
                        checked={faq.isPublished}
                        onChange={() => handleTogglePublish(faq.id)}
                        color="primary"
                        size="sm"
                        aria-label={
                          faq.isPublished ? "Nonaktifkan publikasi" : "Terbitkan ke publik"
                        }
                      />
                    </div>
                  </div>

                  {/* Question */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-start gap-1.5">
                      <span className="text-[9px] font-mono px-1 rounded bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 font-bold shrink-0 mt-0.5">
                        ID
                      </span>
                      <h3 className="font-bold text-sm text-zinc-900 dark:text-white leading-snug">
                        {faq.questionId || faq.question}
                      </h3>
                    </div>

                    {faq.question && faq.questionId && (
                      <div className="flex items-start gap-1.5">
                        <span className="text-[9px] font-mono px-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 font-medium shrink-0 mt-0.5">
                          EN
                        </span>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                          {faq.question}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Answer Snippet */}
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-3 line-clamp-3 leading-relaxed">
                    {stripHtml(faq.answerId).trim() || stripHtml(faq.answer)}
                  </p>
                </div>

                {/* Footer Actions & Reordering */}
                <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                  {/* Accessible Reorder Buttons */}
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(faq.id, "up")}
                      disabled={index === 0 || isReordering}
                      aria-label={`Pindahkan urutan item "${faq.question}" ke atas`}
                      title="Pindahkan ke atas"
                      className="p-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(faq.id, "down")}
                      disabled={index === filteredFaqs.length - 1 || isReordering}
                      aria-label={`Pindahkan urutan item "${faq.question}" ke bawah`}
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
                      onClick={() => handleOpenEdit(faq)}
                      aria-label={`Edit item: ${faq.question}`}
                      title={isPolicy ? "Edit Panduan" : "Edit FAQ"}
                      className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCandidate(faq)}
                      aria-label={`Hapus item: ${faq.question}`}
                      title={isPolicy ? "Hapus Panduan" : "Hapus FAQ"}
                      className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-rose-500/10 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="pl-1.5 ml-1 border-l border-zinc-200 dark:border-zinc-800 flex items-center">
                      <AdminTableCheckbox
                        checked={selectedIds.has(faq.id)}
                        onChange={() => handleToggleSelect(faq.id)}
                        aria-label={`Pilih item: ${faq.question}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Edit/Create with Bilingual AI Translate */}
      <FaqFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        faq={selectedFaq}
        defaultCategory={defaultFormCategory}
        existingCategories={categories}
        onSave={handleSave}
      />

      {/* Confirm Deletion Dialog */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        onClose={() => setDeleteCandidate(null)}
        onConfirm={handleDeleteConfirm}
        title={
          deleteCandidate && (deleteCandidate.category || "").toLowerCase() === "policy"
            ? "Hapus Kartu Panduan"
            : "Hapus Tanya Jawab (FAQ)"
        }
        description={
          deleteCandidate ? (
            <span>
              Apakah Anda yakin ingin menghapus{" "}
              {deleteCandidate.category === "Policy" ? "panduan" : "pertanyaan"}{" "}
              <strong className="text-zinc-900 dark:text-white">
                &ldquo;{deleteCandidate.questionId || deleteCandidate.question}&rdquo;
              </strong>
              ? Data ini tidak akan lagi ditampilkan pada website publik.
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
      <AdminFloatingBar
        show={selectedIds.size > 0}
        status="changed"
        message={`${selectedIds.size} FAQ dipilih`}
        description="Lakukan aksi serentak untuk FAQ yang dipilih"
        saveLabel="Hapus Terpilih"
        saveIcon={<Trash2 className="w-4 h-4" />}
        onSave={() => setShowBulkDeleteConfirm(true)}
        isLoading={isBulkDeleting || isBulkStatusChanging}
        onCancel={handleClearSelection}
        cancelLabel="Batal"
        extraActions={
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => handleBulkTogglePublish(true)}
              isLoading={isBulkStatusChanging}
              className="text-xs h-7 px-2.5 font-medium border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
            >
              Terbitkan
            </Button>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => handleBulkTogglePublish(false)}
              isLoading={isBulkStatusChanging}
              className="text-xs h-7 px-2.5 font-medium border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 cursor-pointer"
            >
              Jadikan Draft
            </Button>
          </div>
        }
        enableKeyboardShortcut={false}
      />

      {/* Bulk Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showBulkDeleteConfirm}
        onClose={() => setShowBulkDeleteConfirm(false)}
        onConfirm={handleBulkDelete}
        title="Hapus FAQ Terpilih"
        description={`Apakah Anda yakin ingin menghapus ${selectedIds.size} item FAQ yang dipilih? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus Semua Terpilih"
        cancelText="Batal"
        variant="danger"
        isLoading={isBulkDeleting}
      />
    </div>
  );
}

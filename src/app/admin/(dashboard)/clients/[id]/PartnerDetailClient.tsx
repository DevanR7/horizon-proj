"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Globe,
  ExternalLink,
  Calendar,
  Layers,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  Check,
  FolderKanban,
  Plus,
  ArrowRight,
  Sun,
  Moon,
  Grid,
  Share2,
  Clock,
  ShieldCheck,
  Compass,
} from "lucide-react";
import {
  Button,
  Badge,
  ConfirmDialog,
  RichTextContent,
  toast,
} from "@/components/ui";
import { AdminBackButton } from "@/components/admin/AdminBackButton";
import { formatSmartDateHuman } from "@/lib/date-utils";
import { stripHtml } from "@/lib/utils";
import {
  PartnerItem,
  RelatedProject,
  PARTNER_TYPE_BADGES,
  PARTNER_TYPE_LABELS,
  PARTNER_TYPE_BADGE_VARIANTS,
} from "../types";
import {
  deletePartnerAction,
  togglePartnerFeaturedAction,
  duplicatePartnerAction,
} from "../actions";

interface PartnerDetailClientProps {
  partner: PartnerItem;
  relatedProjects: RelatedProject[];
}

export function PartnerDetailClient({
  partner: initialPartner,
  relatedProjects,
}: PartnerDetailClientProps) {
  const router = useRouter();
  const [partner, setPartner] = useState<PartnerItem>(initialPartner);
  const [isPending, startTransition] = useTransition();

  // Modals & previews
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [logoPreviewBg, setLogoPreviewBg] = useState<"light" | "dark" | "checkered">("light");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const badge = PARTNER_TYPE_BADGES[partner.type] || PARTNER_TYPE_BADGES.CLIENT;

  const handleToggleFeatured = () => {
    const nextStatus = !partner.isFeatured;
    setPartner((prev) => ({ ...prev, isFeatured: nextStatus }));

    startTransition(async () => {
      const res = await togglePartnerFeaturedAction(partner.id, nextStatus);
      if (res.success) {
        toast.success(
          nextStatus
            ? `Klien "${partner.name}" sekarang aktif ditampilkan di showcase!`
            : `Klien "${partner.name}" disembunyikan dari showcase.`
        );
        router.refresh();
      } else {
        // Revert
        setPartner((prev) => ({ ...prev, isFeatured: !nextStatus }));
        toast.error(res.error || "Gagal mengubah status showcase.");
      }
    });
  };

  const handleDuplicate = () => {
    startTransition(async () => {
      const res = await duplicatePartnerAction(partner.id);
      if (res.success && res.partner) {
        toast.success(`Berhasil menduplikasi "${partner.name}"!`);
        router.push(`/admin/clients/${res.partner.id}`);
      } else {
        toast.error(res.error || "Gagal menduplikasi klien.");
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deletePartnerAction(partner.id);
      if (res.success) {
        toast.success(`Data klien "${partner.name}" berhasil dihapus.`);
        router.push("/admin/clients");
        router.refresh();
      } else {
        toast.error(res.error || "Gagal menghapus klien.");
      }
    });
  };

  const handleCopyWebsite = () => {
    if (!partner.websiteUrl) return;
    navigator.clipboard.writeText(partner.websiteUrl);
    setCopiedUrl(true);
    toast.success("Tautan website berhasil disalin!");
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div>
          <div className="pb-2">
            <AdminBackButton
              href="/admin/clients"
              label="Kembali ke Daftar Klien"
              current={partner.name}
            />
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-geist text-zinc-900 dark:text-white tracking-tight">
              {partner.name}
            </h1>
            <Badge variant={PARTNER_TYPE_BADGE_VARIANTS[partner.type]} size="md">
              {PARTNER_TYPE_LABELS[partner.type]}
            </Badge>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Inspeksi profil lengkap entitas, cakupan rekayasa sistem, dan sinergi studi kasus portofolio.
          </p>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleToggleFeatured}
            disabled={isPending}
            leftIcon={
              partner.isFeatured ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5 text-emerald-500" />
              )
            }
          >
            {partner.isFeatured ? "Sembunyikan" : "Tampilkan di Web"}
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleDuplicate}
            disabled={isPending}
            leftIcon={<Copy className="w-3.5 h-3.5" />}
          >
            Duplikasi
          </Button>

          <Link href={`/admin/clients/${partner.id}/edit`}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit className="w-3.5 h-3.5" />}
            >
              Edit Klien
            </Button>
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20"
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          >
            Hapus
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Details & Right Meta */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Primary Dossier */}
        <div className="lg:col-span-8 space-y-6">
          {/* Hero Profile Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              {/* Logo Box */}
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-center p-3 overflow-hidden shrink-0 transition-colors ${
                  logoPreviewBg === "light"
                    ? "bg-white text-zinc-900"
                    : logoPreviewBg === "dark"
                    ? "bg-[#0f0f11] text-white"
                    : "bg-zinc-100 dark:bg-zinc-800"
                }`}
              >
                {partner.logoUrl ? (
                  <img
                    src={partner.logoUrl}
                    alt={partner.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="font-bold text-2xl text-sky-600 dark:text-sky-400">
                    {partner.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              {/* Bio & Details */}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold font-geist text-zinc-900 dark:text-zinc-100">
                    {partner.name}
                  </h2>
                  <Badge
                    variant={partner.isFeatured ? "emerald" : "zinc"}
                    size="sm"
                  >
                    {partner.isFeatured ? "Showcase Aktif" : "Disembunyikan"}
                  </Badge>
                </div>

                {partner.industry && (
                  <div className="flex items-center gap-2 text-xs font-mono text-sky-600 dark:text-sky-400">
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>{partner.industry}</span>
                  </div>
                )}

                {partner.websiteUrl && (
                  <div className="pt-1 flex items-center gap-3">
                    <a
                      href={partner.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#800020] rounded-xs"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>{partner.websiteUrl.replace(/^https?:\/\/(www\.)?/, "")}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyWebsite}
                      className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-xs p-1 rounded-md"
                      title="Salin Tautan"
                    >
                      {copiedUrl ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cakupan Proyek & Uraian Kerjasama */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-zinc-100 dark:border-[#27272a]">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-zinc-100">
                Ruang Lingkup Proyek & Deskripsi Solusi
              </h3>
            </div>

            {partner.projectScope && (
              <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-[#6b081e]/20 border border-rose-200/60 dark:border-[#800020]/40">
                <span className="block text-[10px] font-mono uppercase tracking-wider text-[#800020] dark:text-[#ffb2b6] font-semibold mb-1">
                  Scope of Work (Cakupan Rekayasa)
                </span>
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {partner.projectScope}
                </p>
              </div>
            )}

            <div>
              <span className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Uraian Lengkap Kolaborasi
              </span>
              {stripHtml(partner.description).trim() ? (
                <RichTextContent
                  content={partner.description}
                  defaultAlign="left"
                  hyphenatePlain={false}
                  className="p-4 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/70 dark:border-[#27272a] text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed"
                />
              ) : (
                <p className="text-xs text-zinc-400 italic">
                  Belum ada uraian kolaborasi yang dicantumkan.
                </p>
              )}
            </div>
          </div>

          {/* Sinergi Portofolio (Proyek Terkait) */}
          <div className="p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-[#27272a]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <FolderKanban className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-zinc-100">
                    Sinergi Portofolio (Proyek Terkait)
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Proyek rekayasa sistem yang terasosiasi langsung dengan klien ini.
                  </p>
                </div>
              </div>

              <Link href="/admin/projects/create">
                <Button variant="ghost" size="xs" leftIcon={<Plus className="w-3 h-3 text-[#800020] dark:text-[#ffb2b6]" />}>
                  Tambah Proyek Baru
                </Button>
              </Link>
            </div>

            {relatedProjects.length > 0 ? (
              <div className="space-y-3">
                {relatedProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/80 dark:border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#800020]/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-100 dark:bg-[#6b081e]/40 text-[#800020] dark:text-[#ffb2b6]">
                          {proj.category || "Proyek Portofolio"}
                        </span>
                        {proj.metricHighlight && (
                          <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                            ★ {proj.metricHighlight}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100">
                        {proj.title}
                      </h4>
                      {proj.shortDesc && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                          {proj.shortDesc}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <Link href={`/admin/projects/${proj.id}`}>
                        <Button variant="secondary" size="xs" rightIcon={<ArrowRight className="w-3 h-3" />}>
                          Kelola Proyek
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center rounded-xl bg-zinc-50/50 dark:bg-[#202024]/40 border border-dashed border-zinc-200 dark:border-[#27272a]">
                <FolderKanban className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Belum Ada Proyek Portofolio yang Tertaut
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                  Anda dapat membuat studi kasus proyek baru dengan mencantumkan nama klien ini untuk menampilkan relasi otomatis.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (4 cols): Metadata & Controls */}
        <div className="lg:col-span-4 space-y-6">
          {/* Status & Visibilitas Publik */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs space-y-4">
            <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-zinc-100 pb-2 border-b border-zinc-100 dark:border-[#27272a]">
              Status Publikasi Portofolio
            </h3>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/70 dark:border-[#27272a]">
              <div>
                <span className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Visibilitas Showcase
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {partner.isFeatured ? "Tayang di web publik" : "Disembunyikan"}
                </span>
              </div>
              <Button
                variant={partner.isFeatured ? "primary" : "secondary"}
                size="xs"
                onClick={handleToggleFeatured}
                disabled={isPending}
              >
                {partner.isFeatured ? "Aktif" : "Nonaktif"}
              </Button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-zinc-100 dark:border-[#27272a]">
                <span className="text-zinc-500 font-mono text-[11px]">Urutan Tampil:</span>
                <span className="font-bold font-mono text-zinc-800 dark:text-zinc-200">#{partner.order}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-zinc-100 dark:border-[#27272a]">
                <span className="text-zinc-500 font-mono text-[11px]">Kategori:</span>
                <span className="font-medium text-zinc-800 dark:text-zinc-200">{PARTNER_TYPE_LABELS[partner.type]}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-zinc-500 font-mono text-[11px]">Halaman Tampil:</span>
                <span className="font-medium text-[#800020] dark:text-[#ffb2b6]">/about & Homepage</span>
              </div>
            </div>
          </div>

          {/* Durasi & Linimasa Kolaborasi */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs space-y-4">
            <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-zinc-100 pb-2 border-b border-zinc-100 dark:border-[#27272a]">
              Linimasa Kerjasama
            </h3>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-[11px] font-mono uppercase text-zinc-400">
                    Periode Kerjasama
                  </span>
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 mt-0.5">
                    {partner.startDate
                      ? `${formatSmartDateHuman(partner.startDate, "id")} - ${
                          partner.endDate
                            ? formatSmartDateHuman(partner.endDate, "id")
                            : "Sekarang (Aktif)"
                        }`
                      : "Periode belum diset"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Logo Asset Inspector */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-[#27272a]">
              <h3 className="text-sm font-bold font-geist text-zinc-900 dark:text-zinc-100">
                Inspeksi Berkas Logo
              </h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Latar Terang"
                  onClick={() => setLogoPreviewBg("light")}
                  className={`p-1 rounded-md text-xs transition-colors ${
                    logoPreviewBg === "light"
                      ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-white"
                      : "text-zinc-400"
                  }`}
                >
                  <Sun className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  title="Latar Gelap"
                  onClick={() => setLogoPreviewBg("dark")}
                  className={`p-1 rounded-md text-xs transition-colors ${
                    logoPreviewBg === "dark"
                      ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-white"
                      : "text-zinc-400"
                  }`}
                >
                  <Moon className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  title="Latar Transparan"
                  onClick={() => setLogoPreviewBg("checkered")}
                  className={`p-1 rounded-md text-xs transition-colors ${
                    logoPreviewBg === "checkered"
                      ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-white"
                      : "text-zinc-400"
                  }`}
                >
                  <Grid className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div
              className={`w-full h-28 rounded-xl border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-center p-3 transition-colors ${
                logoPreviewBg === "light"
                  ? "bg-white text-zinc-900"
                  : logoPreviewBg === "dark"
                  ? "bg-[#0f0f11] text-white"
                  : "bg-zinc-100 dark:bg-zinc-800"
              }`}
            >
              {partner.logoUrl ? (
                <img
                  src={partner.logoUrl}
                  alt={partner.name}
                  className="max-h-20 max-w-[85%] object-contain"
                />
              ) : (
                <span className="text-xs font-mono text-zinc-400">Tidak ada berkas logo</span>
              )}
            </div>

            {partner.logoUrl && (
              <div className="text-[11px] font-mono text-zinc-400 break-all bg-zinc-50 dark:bg-[#202024] p-2.5 rounded-xl border border-zinc-200/60 dark:border-[#27272a]">
                {partner.logoUrl}
              </div>
            )}
          </div>

          {/* Audit Metadata */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs text-xs space-y-2 text-zinc-500">
            <div className="flex items-center justify-between">
              <span>Database ID:</span>
              <span className="font-mono text-zinc-800 dark:text-zinc-200 font-semibold">#{partner.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Dibuat:</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">
                {formatSmartDateHuman(partner.createdAt, "id", { forceIncludeDay: true })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Pembaruan:</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">
                {formatSmartDateHuman(partner.updatedAt, "id", { forceIncludeDay: true })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Data Klien?"
        description={
          <span>
            Apakah Anda yakin ingin menghapus data entitas <strong>{partner.name}</strong>?
            Tindakan ini permanen dan akan menghapus logo serta data kolaborasi dari daftar showcase portofolio publik.
          </span>
        }
        confirmText="Ya, Hapus Klien"
        cancelText="Batal"
        variant="danger"
        isLoading={isPending}
      />
    </div>
  );
}

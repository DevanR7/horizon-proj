"use client";

import { sanitizeHtml } from "@/lib/sanitize";
import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ExternalLink,
  FileText,
  Star,
  Edit2,
  Trash2,
  Copy,
  Check,
  CheckCircle2,
  Layers,
  Download,
} from "lucide-react";
import {
  Button,
  Badge,
  ConfirmDialog,
  ExpandableCard,
  toast,
} from "@/components/ui";
import {
  AdminFloatingActionButton,
  AdminBackButton,
  AdminActionMenu,
} from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import {
  deleteCertificationAction,
  toggleCertificationFeaturedAction,
  duplicateCertificationAction,
} from "../actions";
import { formatSmartDateHuman } from "@/lib/date-utils";
import { CredentialType } from "../types";

interface CertificationDetailData {
  id: number;
  type?: CredentialType;
  name: string;
  issuer: string;
  issueDate: Date | string;
  expiryDate?: Date | string | null;
  doesNotExpire: boolean;
  credentialId?: string | null;
  credentialUrl?: string | null;
  fileUrl?: string | null;
  category?: string | null;
  skills?: string | null;
  description?: string | null;
  isFeatured: boolean;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export function CertificationDetailClient({
  certification,
}: {
  certification: CertificationDetailData;
}) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const cT = t.admin.certifications;

  const [isPending, startTransition] = useTransition();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyId = () => {
    if (!certification.credentialId) return;
    navigator.clipboard.writeText(certification.credentialId);
    setCopiedId(true);
    toast.success(cT.copyIdSuccessToast.replace("{id}", certification.credentialId));
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deleteCertificationAction(certification.id);
      if (res.success) {
        toast.success(cT.toastDeleted.replace("{name}", certification.name));
        router.push("/admin/certifications");
        router.refresh();
      } else {
        toast.error(res.error || cT.toastDeleteFailed);
      }
    });
  };

  const handleToggleFeatured = () => {
    startTransition(async () => {
      const res = await toggleCertificationFeaturedAction(
        certification.id,
        !certification.isFeatured
      );
      if (res.success) {
        toast.success(
          certification.isFeatured
            ? cT.toastFeaturedOff.replace("{name}", certification.name)
            : cT.toastFeaturedOn.replace("{name}", certification.name)
        );
        router.refresh();
      } else {
        toast.error(res.error || cT.toastFeaturedFailed);
      }
    });
  };

  const handleDuplicate = () => {
    startTransition(async () => {
      const res = await duplicateCertificationAction(certification.id);
      if (res.success && res.certification) {
        toast.success(
          (cT.toastDuplicated || "Sertifikasi berhasil diduplikasi: {name}").replace(
            "{name}",
            certification.name
          )
        );
        router.push(`/admin/certifications/${res.certification.id}`);
        router.refresh();
      } else {
        toast.error(res.error || cT.toastDuplicateFailed || "Gagal menduplikasi sertifikasi.");
      }
    });
  };

  const parsedSkills = certification.skills
    ? certification.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const issueDateFormatted = formatSmartDateHuman(
    certification.issueDate,
    language
  );

  const expiryDateFormatted = certification.doesNotExpire
    ? cT.lifetimeLabel
    : certification.expiryDate
    ? formatSmartDateHuman(certification.expiryDate, language)
    : cT.notSpecified;

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 font-sans">
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 md:gap-8 lg:gap-12 pb-5 sm:pb-6 border-b border-zinc-200 dark:border-white/10">
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-3xl sm:max-w-4xl">
          {/* Breadcrumb Navigation */}
          <AdminBackButton
            href="/admin/certifications"
            label={cT.breadcrumbList}
            current={
              <span className="inline-flex items-center gap-1.5 truncate max-w-sm">
                <span className="font-mono text-zinc-400">#{certification.id}</span>
                <span>/</span>
                <span className="truncate">{certification.name}</span>
              </span>
            }
          />

          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight font-geist leading-snug">
            {certification.name}
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap md:self-start md:pt-1">
          <Link href={`/admin/certifications/${certification.id}/edit`}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              {cT.btnEdit}
            </Button>
          </Link>

          <AdminActionMenu
            mode="button"
            label={language === "en" ? "More Actions" : "Aksi Lainnya"}
            size="sm"
            items={[
              {
                label: cT.duplicateActionTooltip || "Duplikat",
                icon: <Copy className="w-4 h-4" />,
                onClick: handleDuplicate,
                disabled: isPending,
              },
              {
                label: certification.isFeatured
                  ? cT.unmarkFeaturedTooltip
                  : cT.markFeaturedTooltip,
                icon: <Star className="w-4 h-4" />,
                onClick: handleToggleFeatured,
                disabled: isPending,
              },
              ...(certification.credentialUrl
                ? [
                    {
                      label: cT.btnVerifyOnline,
                      icon: <ExternalLink className="w-4 h-4" />,
                      href: certification.credentialUrl,
                      external: true,
                    },
                  ]
                : []),
              ...(certification.fileUrl
                ? [
                    {
                      label: cT.btnDownloadDoc,
                      icon: <Download className="w-4 h-4" />,
                      href: certification.fileUrl,
                      external: true,
                    },
                  ]
                : []),
              { separator: true },
              {
                label: cT.btnDelete,
                icon: <Trash2 className="w-4 h-4" />,
                variant: "danger",
                onClick: () => setDeleteDialogOpen(true),
              },
            ]}
          />
        </div>
      </div>

      {/* 2. Main Content Grid (Two Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 Cols): Narrative & Credential Verification */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Card: Informasi Validitas & Kredensial */}
          <ExpandableCard
            title={cT.cardValidityTitle}
            description={cT.cardValidityDesc}
            icon={<ShieldCheck className="w-4 h-4 text-emerald-500" />}
            defaultExpanded={true}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Lembaga / Penerbit Resmi */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1 sm:col-span-2">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {language === "en" ? "Issuing Organization / Institution" : "Lembaga / Penerbit Resmi"}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white leading-relaxed">
                  {certification.issuer}
                </span>
              </div>

              {/* Tipe & Status Kredensial */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1.5">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {language === "en" ? "Credential Type" : "Tipe Kredensial"}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700">
                    {certification.type === "COURSE"
                      ? (language === "en" ? "Online Course" : "Kursus Online")
                      : certification.type === "BOOTCAMP"
                      ? "Bootcamp"
                      : certification.type === "WORKSHOP"
                      ? "Workshop"
                      : (language === "en" ? "Professional Certification" : "Sertifikasi Profesi")}
                  </span>
                  {certification.isFeatured && (
                    <Badge variant="amber" size="sm">
                      {cT.filterPillFeatured}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Kategori Spesialisasi */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1.5">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {language === "en" ? "Specialization Category" : "Kategori Spesialisasi"}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {certification.category || (language === "en" ? "General / Uncategorized" : "Umum / Tanpa Kategori")}
                </span>
              </div>

              {/* Tanggal Terbit */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {cT.labelIssueDate}
                </span>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {issueDateFormatted}
                </span>
              </div>

              {/* Masa Berlaku */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                  {cT.labelValidityPeriod}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                    {expiryDateFormatted}
                  </span>
                  {certification.doesNotExpire ? (
                    <Badge variant="emerald" size="sm">
                      {cT.badgeActiveLifetime}
                    </Badge>
                  ) : (
                    <Badge variant="zinc" size="sm">
                      {cT.badgeTimed}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Nomor / ID Kredensial */}
              {certification.credentialId && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-1 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                      {cT.labelCredentialId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {copiedId ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{cT.copyId}</span>
                    </button>
                  </div>
                  <span className="text-sm font-mono font-bold text-zinc-900 dark:text-white break-all">
                    {certification.credentialId}
                  </span>
                </div>
              )}

              {/* Tautan Verifikasi Online */}
              {certification.credentialUrl && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:col-span-2">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                      {language === "en" ? "Official Verification Link" : "Tautan Verifikasi Resmi"}
                    </span>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate max-w-md font-mono">
                      {certification.credentialUrl}
                    </span>
                  </div>
                  <a
                    href={certification.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#800020] hover:bg-[#6b081e] text-white shadow-xs transition-colors shrink-0"
                  >
                    <span>{cT.btnVerifyOnline}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </ExpandableCard>

          {/* Card: Silabus & Uraian Kompetensi */}
          <ExpandableCard
            title={cT.cardSyllabusTitle}
            description={cT.cardSyllabusDesc}
            icon={<FileText className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
            defaultExpanded={true}
          >
            {certification.description ? (
              /<[a-z][\s\S]*>/i.test(certification.description) ? (
                <div
                  className="rich-text-content text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans space-y-3"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(certification.description) }}
                />
              ) : (
                <div className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap font-sans space-y-3">
                  {certification.description}
                </div>
              )
            ) : (
              <p className="text-xs text-zinc-400 italic">
                {cT.noSyllabus}
              </p>
            )}

            {parsedSkills.length > 0 && (
              <div className="pt-4 border-t border-zinc-100 dark:border-white/5 flex flex-col gap-2">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider font-mono">
                  {cT.relatedCompetencies}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {parsedSkills.map((sk, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-rose-50 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] border border-rose-200 dark:border-[#800020]/40"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </ExpandableCard>
        </div>

        {/* Right Column (4 Cols): Digital Assets & System Metadata */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Card: Berkas Dokumen Fisik / Digital */}
          <ExpandableCard
            title={cT.cardDocumentTitle}
            description={cT.cardDocumentDesc}
            icon={<FileText className="w-4 h-4 text-amber-500" />}
            defaultExpanded={true}
          >
            {certification.fileUrl ? (
              <div className="flex flex-col gap-3">
                {(() => {
                  const clean = certification.fileUrl.split("?")[0].split("#")[0].toLowerCase();
                  const isPdf = clean.endsWith(".pdf") || certification.fileUrl.toLowerCase().includes(".pdf");
                  const isImage = /\.(png|jpe?g|webp|svg|gif)$/i.test(clean) || certification.fileUrl.startsWith("data:image/");

                  if (isImage) {
                    return (
                      <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-white/10 max-h-72 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center p-2">
                        <img
                          src={certification.fileUrl}
                          alt={certification.name}
                          className="max-h-64 w-auto object-contain rounded-lg"
                        />
                      </div>
                    );
                  }

                  if (isPdf) {
                    return (
                      <div className="flex flex-col gap-2">
                        <div className="w-full h-80 rounded-xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-zinc-900 shadow-inner">
                          <iframe
                            src={`${certification.fileUrl}#toolbar=0&navpanes=0`}
                            title={certification.name}
                            className="w-full h-full border-none"
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-zinc-500 font-mono px-1">
                          <span className="flex items-center gap-1 text-rose-500 font-medium">
                            <FileText className="w-3.5 h-3.5" /> Dokumen PDF Tersemat
                          </span>
                          <a
                            href={certification.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1 text-xs font-sans transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Buka di Tab Baru</span>
                          </a>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-white/10 flex items-center gap-3">
                      <FileText className="w-8 h-8 text-rose-500 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                          {cT.docProofTitle}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {cT.docProofSub}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <a
                  href={certification.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-[#800020] hover:bg-[#6b081e] text-white shadow-sm transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{cT.btnViewFullDoc}</span>
                </a>
              </div>
            ) : (

              <p className="text-xs text-zinc-400 italic">
                {cT.noDocumentUploaded}
              </p>
            )}
          </ExpandableCard>

          {/* Card: Metadata Sistem */}
          <ExpandableCard
            title={cT.cardAuditTitle}
            description={cT.cardAuditDesc}
            icon={<Layers className="w-4 h-4 text-zinc-400" />}
            defaultExpanded={true}
          >
            <div className="text-xs text-zinc-500 dark:text-zinc-400 space-y-2.5">
              <div className="flex items-center justify-between">
                <span>{cT.auditCreated}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {new Date(certification.createdAt).toLocaleDateString(
                    language === "en" ? "en-US" : "id-ID",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span>{cT.auditUpdated}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  {new Date(certification.updatedAt).toLocaleDateString(
                    language === "en" ? "en-US" : "id-ID",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span>{cT.displayOrderLabel}</span>
                <span className="font-mono text-zinc-900 dark:text-white">
                  #{certification.order}
                </span>
              </div>
            </div>
          </ExpandableCard>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title={cT.deleteModalTitle}
        description={cT.deleteModalDesc
          .replace("{name}", certification.name)
          .replace("{issuer}", certification.issuer)}
        confirmText={cT.deleteModalConfirmBtn}
        cancelText={cT.cancelBtn}
        variant="danger"
        isLoading={isPending}
      />

      {/* Floating Action Button (FAB) for Edit Action & Scroll-to-Top */}
      <AdminFloatingActionButton
        href={`/admin/certifications/${certification.id}/edit`}
        label={cT.btnEdit}
        icon={<Edit2 className="w-4 h-4" />}
        variant="primary"
        hideOnDesktop={true}
        mobileRound={true}
      />
    </div>
  );
}

export default CertificationDetailClient;

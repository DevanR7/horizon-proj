"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  Building2,
  Calendar,
  ExternalLink,
  FileText,
  ShieldCheck,
  Star,
  Copy,
  Check,
  MoreVertical,
  Edit2,
  Trash2,
  CopyCheck,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { Badge, Button, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { toast } from "@/components/ui/Toast";
import { useLanguage } from "@/context/LanguageContext";
import { CertificationItem } from "../types";
import { formatSmartDateHuman } from "@/lib/date-utils";

interface CertificationGridViewProps {
  certifications: CertificationItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onPreview: (cert: CertificationItem) => void;
  onEdit: (cert: CertificationItem) => void;
  onDuplicate: (cert: CertificationItem) => void;
  onDelete: (cert: CertificationItem) => void;
  onToggleFeatured: (cert: CertificationItem) => void;
}

export function CertificationGridView({
  certifications,
  selectedIds = [],
  onSelectRow,
  onPreview,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleFeatured,
}: CertificationGridViewProps) {
  const { t, language } = useLanguage();
  const cT = t.admin.certifications;
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopyId = (cert: CertificationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!cert.credentialId) return;
    navigator.clipboard.writeText(cert.credentialId);
    setCopiedId(cert.id);
    toast.success(cT.copyIdSuccessToast.replace("{id}", cert.credentialId));
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {certifications.map((cert) => {
        const issueDateStr = formatSmartDateHuman(cert.issueDate, language);

        const cleanFileUrl = cert.fileUrl
          ? cert.fileUrl.split("?")[0].split("#")[0].toLowerCase()
          : "";
        const isPdf =
          cleanFileUrl.endsWith(".pdf") ||
          Boolean(cert.fileUrl?.toLowerCase().includes(".pdf"));
        const isImage =
          Boolean(
            cleanFileUrl &&
              (cleanFileUrl.endsWith(".png") ||
                cleanFileUrl.endsWith(".jpg") ||
                cleanFileUrl.endsWith(".jpeg") ||
                cleanFileUrl.endsWith(".webp") ||
                cleanFileUrl.endsWith(".svg") ||
                cleanFileUrl.endsWith(".gif"))
          ) || Boolean(cert.fileUrl?.startsWith("data:image/"));


        const isSelected = selectedIds.includes(cert.id);

        return (
          <div
            key={cert.id}
            className={`group rounded-2xl bg-white dark:bg-[#18181b] shadow-xs hover:border-[#800020]/40 dark:hover:border-[#ffb2b6]/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden relative ${
              isSelected
                ? "ring-2 ring-[#800020] dark:ring-[#c29b72] border-transparent shadow-md"
                : "border border-zinc-200 dark:border-[#27272a]"
            }`}
          >
            {/* Top Media / Thumbnail Banner with Next.js prefetching Link */}
            <Link
              href={`/admin/certifications/${cert.id}`}
              prefetch={true}
              className="relative h-36 w-full bg-gradient-to-br from-zinc-100 via-zinc-50 to-zinc-200/50 dark:from-[#202025] dark:via-[#19191d] dark:to-[#141416] flex items-center justify-center cursor-pointer overflow-hidden border-b border-zinc-100 dark:border-[#27272a] block"
            >
              {/* Subtle background radial motif */}
              <div className="absolute inset-0 bg-[radial-gradient(#800020_1px,transparent_1px)] dark:bg-[radial-gradient(#ffb2b6_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.07] pointer-events-none" />

              {isImage ? (
                <img
                  src={cert.fileUrl!}
                  alt={cert.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : isPdf ? (
                <div className="flex flex-col items-center gap-1.5 text-zinc-500 dark:text-zinc-400 relative z-10">
                  <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-xs group-hover:scale-110 transition-transform duration-300">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold tracking-wider uppercase font-mono text-zinc-500 dark:text-zinc-400">
                    {cT.pdfDocumentBadge}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-zinc-500 dark:text-zinc-400 relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-white/90 dark:bg-[#25252a]/90 backdrop-blur-xs border border-zinc-200/80 dark:border-zinc-700/80 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300">
                    <Award className="w-6 h-6 text-[#800020] dark:text-[#ffb2b6]" />
                  </div>
                  <span className="text-[10px] font-semibold tracking-wider uppercase font-mono text-zinc-500 dark:text-zinc-400">
                    {cT.proCredentialBadge}
                  </span>
                </div>
              )}

              {/* Badges on banner */}
              <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5 z-10 max-w-[85%]">
                <span className={`inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md backdrop-blur-xs text-[9px] font-bold tracking-wider uppercase border shadow-xs ${
                  cert.type === "COURSE"
                    ? "bg-sky-600/90 text-white border-sky-400/30"
                    : cert.type === "BOOTCAMP"
                    ? "bg-emerald-600/90 text-white border-emerald-400/30"
                    : cert.type === "WORKSHOP"
                    ? "bg-amber-600/90 text-white border-amber-400/30"
                    : "bg-purple-600/90 text-white border-purple-400/30"
                }`}>
                  {cert.type === "COURSE"
                    ? (language === "en" ? "Course" : "Kursus")
                    : cert.type === "BOOTCAMP"
                    ? "Bootcamp"
                    : cert.type === "WORKSHOP"
                    ? "Workshop"
                    : (language === "en" ? "Cert" : "Sertifikasi")}
                </span>
                {cert.category && (
                  <span className="inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[10px] font-medium tracking-wide">
                    {cert.category}
                  </span>
                )}
                {cert.isFeatured && (
                  <span className="inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md bg-amber-500/90 backdrop-blur-xs text-white text-[10px] font-semibold gap-1 shadow-xs">
                    <Star className="w-3 h-3 fill-white" /> {cT.filterPillFeatured}
                  </span>
                )}
              </div>

              {/* View Overlay on Hover */}
              <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
                <span className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#1a1a1e]/95 text-zinc-900 dark:text-white text-xs font-semibold flex items-center gap-1.5 shadow-md border border-zinc-200 dark:border-zinc-700">
                  <Eye className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" /> {cT.viewDetailAction}
                </span>
              </div>
            </Link>

            {/* Card Content */}
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                {/* Issuer */}
                <p className="text-[11px] font-semibold text-[#800020] dark:text-[#ffb2b6] flex items-center gap-1.5 truncate mb-1">
                  <Building2 className="w-3 h-3 shrink-0" />
                  {cert.issuer}
                </p>

                {/* Title */}
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug line-clamp-2">
                  <Link
                    href={`/admin/certifications/${cert.id}`}
                    prefetch={true}
                    className="hover:text-[#800020] dark:hover:text-[#ffb2b6] cursor-pointer transition-colors"
                  >
                    {cert.name}
                  </Link>
                </h3>

                {/* Date & Validity */}
                <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-2">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{cT.issuedOn.replace("{date}", issueDateStr)}</span>
                  <span>•</span>
                  <span className={cert.doesNotExpire ? "text-emerald-600 dark:text-emerald-400 font-medium" : ""}>
                    {cert.doesNotExpire ? cT.lifetimeValidityTag : cT.hasExpiryTag}
                  </span>
                </div>

                {/* Credential ID Chip */}
                {cert.credentialId && (
                  <div className="mt-3 flex items-center justify-between p-2 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-[#2a2a30]">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="text-[11px] font-mono text-zinc-600 dark:text-zinc-300 truncate">
                        {cert.credentialId}
                      </span>
                    </div>
                    <Tooltip
                      content={copiedId === cert.id ? "ID Tersalin!" : cT.copyIdTooltip}
                      side="top"
                    >
                      <button
                        type="button"
                        onClick={(e) => handleCopyId(cert, e)}
                        aria-label={cT.copyIdTooltip}
                        className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white p-1 transition-colors cursor-pointer"
                      >
                        {copiedId === cert.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </Tooltip>
                  </div>
                )}
              </div>

              {/* Card Footer: Quick Actions */}
              <div className="pt-3 mt-3 border-t border-zinc-100 dark:border-[#242428] flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {cert.credentialUrl && (
                    <Tooltip content={cT.verifyOnlineTooltip} side="top">
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={cT.verifyOnlineTooltip}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-zinc-100 dark:hover:bg-[#25252a] transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </Tooltip>
                  )}
                  <Tooltip
                    content={cert.isFeatured ? cT.unmarkFeaturedTooltip : cT.markFeaturedTooltip}
                    side="top"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(cert)}
                      aria-label={cert.isFeatured ? cT.unmarkFeaturedTooltip : cT.markFeaturedTooltip}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        cert.isFeatured
                          ? "text-amber-500 bg-amber-50 dark:bg-amber-950/30"
                          : "text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-[#25252a]"
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${cert.isFeatured ? "fill-amber-500" : ""}`} />
                    </button>
                  </Tooltip>
                </div>

                <div className="flex items-center gap-1">
                  <Tooltip content={cT.editActionTooltip} side="top">
                    <button
                      type="button"
                      onClick={() => onEdit(cert)}
                      aria-label={cT.editActionTooltip}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#25252a] transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>

                  <AdminActionMenu
                    mode="dots"
                    size="sm"
                    variant="ghost"
                    align="end"
                    ariaLabel={cT.colActions || "Aksi Sertifikasi"}
                    items={[
                      {
                        label: cT.viewDetailAction,
                        icon: <Eye className="w-4 h-4" />,
                        onClick: () => onPreview(cert),
                      },
                      {
                        label: cT.duplicateActionTooltip,
                        icon: <CopyCheck className="w-4 h-4" />,
                        onClick: () => onDuplicate(cert),
                      },
                      {
                        label: cert.isFeatured
                          ? cT.unmarkFeaturedTooltip
                          : cT.markFeaturedTooltip,
                        icon: <Star className="w-4 h-4" />,
                        onClick: () => onToggleFeatured(cert),
                      },
                      ...(cert.credentialUrl
                        ? [
                            {
                              label: cT.verifyOnlineTooltip,
                              icon: <ExternalLink className="w-4 h-4" />,
                              href: cert.credentialUrl,
                              external: true,
                            },
                          ]
                        : []),
                      { separator: true },
                      {
                        label: cT.deleteActionTooltip,
                        icon: <Trash2 className="w-4 h-4" />,
                        variant: "danger" as const,
                        onClick: () => onDelete(cert),
                      },
                    ]}
                  />

                  {onSelectRow && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-700/60 flex items-center"
                      title={`Pilih ${cert.name}`}
                    >
                      <AdminTableCheckbox
                        checked={isSelected}
                        onChange={(checked) => onSelectRow(cert.id, checked)}
                        ariaLabel={`Pilih sertifikasi ${cert.name}`}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

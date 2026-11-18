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
  Edit2,
  Trash2,
  CopyCheck,
  Eye,
  CheckCircle2,
  GripVertical,
} from "lucide-react";
import { Badge, Tooltip } from "@/components/ui";
import { AdminActionMenu, AdminTableCheckbox } from "@/components/admin";
import { toast } from "@/components/ui/Toast";
import { useLanguage } from "@/context/LanguageContext";
import { CertificationItem } from "../types";
import { formatSmartDateHuman } from "@/lib/date-utils";

interface CertificationTableViewProps {
  certifications: CertificationItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onPreview: (cert: CertificationItem) => void;
  onEdit: (cert: CertificationItem) => void;
  onDuplicate: (cert: CertificationItem) => void;
  onDelete: (cert: CertificationItem) => void;
  onToggleFeatured: (cert: CertificationItem) => void;
  onReorder?: (fromId: number, toId: number) => void;
  integrated?: boolean;
}

export function CertificationTableView({
  certifications,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onPreview,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleFeatured,
  onReorder,
  integrated = false,
}: CertificationTableViewProps) {
  const { t, language } = useLanguage();
  const cT = t.admin.certifications;
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(id));
  };

  const handleDragOver = (e: React.DragEvent, id: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverId !== id) {
      setDragOverId(id);
    }
  };

  const handleDrop = (e: React.DragEvent, targetId: number) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId || !onReorder) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    onReorder(draggedId, targetId);
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleCopyId = (cert: CertificationItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!cert.credentialId) return;
    navigator.clipboard.writeText(cert.credentialId);
    setCopiedId(cert.id);
    toast.success(cT.copyIdSuccessToast.replace("{id}", cert.credentialId));
    setTimeout(() => setCopiedId(null), 2000);
  };

  const isAllSelected =
    certifications.length > 0 &&
    certifications.every((c) => selectedIds.includes(c.id));
  const isSomeSelected =
    !isAllSelected && certifications.some((c) => selectedIds.includes(c.id));

  return (
    <div
      className={
        integrated
          ? "w-full table-scrollbar overflow-x-auto"
          : "w-full table-scrollbar overflow-x-auto rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs"
      }
    >
      <table className="w-full min-w-[780px] text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-zinc-200 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#131316] text-zinc-500 dark:text-zinc-400 font-semibold uppercase tracking-wider text-[10px] whitespace-nowrap">
            {onSelectRow && (
              <th className="py-3 px-3 w-10 text-center shrink-0">
                <AdminTableCheckbox
                  checked={isAllSelected}
                  indeterminate={isSomeSelected}
                  onChange={onSelectAll}
                  ariaLabel={cT.selectAllOnPage || "Pilih semua di halaman ini"}
                />
              </th>
            )}
            {onReorder && <th className="py-3 px-3 w-10 text-center shrink-0">{cT.colOrder}</th>}
            <th className="py-3 px-4 min-w-[220px]">{cT.colCertIssuer}</th>
            <th className="py-3 px-4 hidden md:table-cell min-w-[140px]">{cT.colCategory}</th>
            <th className="py-3 px-4 hidden sm:table-cell min-w-[130px]">{cT.colIssueDate}</th>
            <th className="py-3 px-4 hidden lg:table-cell min-w-[130px]">{cT.colCredentialFile}</th>
            <th className="py-3 px-4 text-center hidden sm:table-cell w-16">{cT.colFeatured}</th>
            <th className="py-3 px-4 text-right w-24 shrink-0">{cT.colActions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]">
          {certifications.map((cert) => {
            const isSelected = selectedIds.includes(cert.id);
            const issueDateStr = formatSmartDateHuman(cert.issueDate, language);

            const isDragging = draggedId === cert.id;
            const isOver = dragOverId === cert.id;

            return (
              <tr
                key={cert.id}
                onDragOver={(e) => handleDragOver(e, cert.id)}
                onDrop={(e) => handleDrop(e, cert.id)}
                className={`transition-all ${
                  isSelected ? "bg-purple-500/5 dark:bg-[#800020]/10" : ""
                } ${
                  isDragging ? "opacity-35 bg-purple-500/10 scale-[0.99]" : ""
                } ${
                  isOver && !isDragging
                    ? "border-t-2 border-purple-500 bg-purple-500/5 dark:bg-purple-500/10"
                    : "hover:bg-zinc-50 dark:hover:bg-[#1f1f23]"
                }`}
              >
                {/* Selection Checkbox */}
                {onSelectRow && (
                  <td className="py-3 px-3 text-center w-10 shrink-0">
                    <AdminTableCheckbox
                      checked={isSelected}
                      onChange={(checked) => onSelectRow(cert.id, checked)}
                      ariaLabel={`Pilih sertifikasi ${cert.name}`}
                    />
                  </td>
                )}
                {/* Drag Handle */}
                {onReorder && (
                  <td className="py-3 px-2 text-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 shrink-0">
                    <Tooltip content={cT.dragTooltip} side="right">
                      <div
                        draggable={Boolean(onReorder)}
                        onDragStart={(e) => handleDragStart(e, cert.id)}
                        onDragEnd={handleDragEnd}
                        className="flex items-center justify-center p-1 rounded-md hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50 cursor-grab active:cursor-grabbing transition-transform active:scale-95"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>
                    </Tooltip>
                  </td>
                )}
                {/* Title & Issuer */}
                <td className="py-3 px-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-zinc-100 dark:bg-[#25252a] flex items-center justify-center shrink-0 mt-0.5">
                      <Award className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`inline-flex items-center shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border whitespace-nowrap ${
                          cert.type === "COURSE"
                            ? "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800"
                            : cert.type === "BOOTCAMP"
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                            : cert.type === "WORKSHOP"
                            ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                            : "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                        }`}>
                          {cert.type === "COURSE"
                            ? (language === "en" ? "Course" : "Kursus")
                            : cert.type === "BOOTCAMP"
                            ? "Bootcamp"
                            : cert.type === "WORKSHOP"
                            ? "Workshop"
                            : (language === "en" ? "Cert" : "Sertifikasi")}
                        </span>
                        <Link
                          href={`/admin/certifications/${cert.id}`}
                          prefetch={true}
                          className="font-bold text-zinc-900 dark:text-white hover:text-[#800020] dark:hover:text-[#ffb2b6] cursor-pointer transition-colors"
                        >
                          {cert.name}
                        </Link>
                        {cert.isFeatured && (
                          <span className="sm:hidden inline-flex items-center text-amber-500 shrink-0">
                            <Star className="w-3.5 h-3.5 fill-amber-500" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {cert.issuer}
                      </p>

                      {/* Mobile metadata tags */}
                      <div className="flex items-center flex-wrap gap-1.5 mt-1.5 sm:hidden">
                        {cert.category && (
                          <span className="inline-flex items-center shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-[#25252a] text-zinc-600 dark:text-zinc-300 text-[10px] font-medium">
                            {cert.category}
                          </span>
                        )}
                        <span className="text-[10px] text-zinc-400 font-medium whitespace-nowrap">
                          {issueDateStr}
                        </span>
                        {cert.fileUrl && (
                          <a
                            href={cert.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[10px] text-purple-600 dark:text-purple-400 font-medium hover:underline whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <FileText className="w-2.5 h-2.5" /> {cT.mobileFile}
                          </a>
                        )}
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[10px] text-sky-600 dark:text-sky-400 font-medium hover:underline whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="w-2.5 h-2.5" /> {cT.mobileVerify}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="py-3 px-4 hidden md:table-cell whitespace-nowrap">
                  {cert.category ? (
                    <span className="inline-flex items-center shrink-0 whitespace-nowrap px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-[#25252a] text-zinc-600 dark:text-zinc-300 text-[11px] font-medium">
                      {cert.category}
                    </span>
                  ) : (
                    <span className="text-zinc-400">-</span>
                  )}
                </td>

                {/* Date */}
                <td className="py-3 px-4 hidden sm:table-cell whitespace-nowrap">
                  <div className="text-[11px] whitespace-nowrap">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200 font-geist block whitespace-nowrap">
                      {issueDateStr}
                    </span>
                    <p className="text-zinc-400 whitespace-nowrap">
                      {cert.doesNotExpire ? cT.lifetimeValidityTag : cT.hasExpiryTag}
                    </p>
                  </div>
                </td>

                {/* Credential & File */}
                <td className="py-3 px-4 hidden lg:table-cell">
                  <div className="flex items-center gap-2">
                    {cert.credentialId && (
                      <Tooltip
                        content={copiedId === cert.id ? "ID Tersalin!" : cT.copyIdTooltip}
                        side="top"
                      >
                        <button
                          type="button"
                          onClick={(e) => handleCopyId(cert, e)}
                          aria-label={cT.copyIdTooltip}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono border border-emerald-200 dark:border-emerald-800/40 hover:bg-emerald-100 transition-colors cursor-pointer"
                        >
                          <ShieldCheck className="w-3 h-3" />
                          <span className="truncate max-w-[90px]">{cert.credentialId}</span>
                          {copiedId === cert.id ? (
                            <Check className="w-2.5 h-2.5" />
                          ) : (
                            <Copy className="w-2.5 h-2.5" />
                          )}
                        </button>
                      </Tooltip>
                    )}

                    {cert.fileUrl && (
                      <Tooltip content={cT.fileTooltip} side="top">
                        <a
                          href={cert.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 rounded-md text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30"
                          aria-label={cT.fileTooltip}
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </a>
                      </Tooltip>
                    )}

                    {cert.credentialUrl && (
                      <Tooltip content={cT.verifyOnlineTooltip} side="top">
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 rounded-md text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30"
                          aria-label={cT.verifyOnlineTooltip}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </Tooltip>
                    )}
                  </div>
                </td>

                {/* Featured */}
                <td className="py-3 px-4 text-center hidden sm:table-cell">
                  <Tooltip
                    content={cert.isFeatured ? cT.unmarkFeaturedTooltip : cT.markFeaturedTooltip}
                    side="top"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(cert)}
                      aria-label={cert.isFeatured ? cT.unmarkFeaturedTooltip : cT.markFeaturedTooltip}
                      className={`p-1.5 rounded-lg transition-colors inline-flex cursor-pointer ${
                        cert.isFeatured
                          ? "text-amber-500 bg-amber-50 dark:bg-amber-950/30"
                          : "text-zinc-300 hover:text-amber-500 dark:text-zinc-600"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${cert.isFeatured ? "fill-amber-500" : ""}`} />
                    </button>
                  </Tooltip>
                </td>

                {/* Actions */}
                <td className="py-3 px-4 text-right shrink-0 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1">
                    <Tooltip content={cT.viewDetailAction} side="top">
                      <button
                        type="button"
                        onClick={() => onPreview(cert)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#25252a] transition-colors"
                        aria-label={cT.viewDetailAction}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                    <Tooltip content={cT.editActionTooltip} side="top">
                      <button
                        type="button"
                        onClick={() => onEdit(cert)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#25252a] transition-colors"
                        aria-label={cT.editActionTooltip}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>

                    <AdminActionMenu
                      mode="dots"
                      size="xs"
                      variant="ghost"
                      align="end"
                      ariaLabel={cT.colActions || "Aksi"}
                      items={[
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
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

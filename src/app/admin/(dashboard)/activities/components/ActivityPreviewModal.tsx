"use client";

import React from "react";
import {
  Users2,
  Calendar,
  Building2,
  MapPin,
  ExternalLink,
  Download,
  FileText,
  Sparkles,
  Tag,
  Maximize2,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { Modal, Button, Badge } from "@/components/ui";
import { isRichText } from "@/lib/utils";
import { ActivityItem, ACTIVITY_TYPE_LABELS } from "../types";
import { formatActivityDate } from "../utils";

interface ActivityPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  activity: ActivityItem | null;
  onEdit: (activity: ActivityItem) => void;
}

export function ActivityPreviewModal({
  isOpen,
  onClose,
  activity,
  onEdit,
}: ActivityPreviewModalProps) {
  if (!activity) return null;

  const typeMeta =
    ACTIVITY_TYPE_LABELS[activity.type] || ACTIVITY_TYPE_LABELS.OTHER;

  const isPdf = activity.attachmentUrl?.toLowerCase().endsWith(".pdf");
  const isImage =
    activity.attachmentUrl &&
    (activity.attachmentUrl.toLowerCase().endsWith(".png") ||
      activity.attachmentUrl.toLowerCase().endsWith(".jpg") ||
      activity.attachmentUrl.toLowerCase().endsWith(".jpeg") ||
      activity.attachmentUrl.toLowerCase().endsWith(".webp"));

  const startDateFormatted = formatActivityDate(activity.startDate, "id");

  const endDateFormatted = activity.isCurrent
    ? "Saat Ini (Aktif)"
    : activity.endDate
    ? formatActivityDate(activity.endDate, "id")
    : "Selesai";

  const skillsList = activity.skills
    ? activity.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Detail Kegiatan & Organisasi"
      description="Pratinjau lengkap riwayat aktivitas, surat tugas/SK, dan capaian kepemimpinan."
      maxWidth="xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            {activity.linkUrl && (
              <a
                href={activity.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Buka Laman Publikasi
              </a>
            )}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(activity);
              }}
            >
              Edit Kegiatan
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onClose}
              className="bg-[#800020] hover:bg-[#6b081e] text-white"
            >
              Tutup
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-6 pt-1">
        {/* Ribbon Header */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-zinc-50 to-zinc-100/60 dark:from-[#1b1b1f] dark:to-[#141416] border border-zinc-200 dark:border-[#27272a]">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider ${typeMeta.badgeBg} ${typeMeta.color}`}
                >
                  {typeMeta.label}
                </span>

                {activity.isCurrent && (
                  <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px]">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Aktif
                  </Badge>
                )}

                {activity.isFeatured && (
                  <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px]">
                    <Sparkles className="w-3 h-3 mr-1" /> Unggulan
                  </Badge>
                )}
              </div>

              <h2 className="text-lg font-bold text-zinc-900 dark:text-white leading-snug">
                {activity.title}
              </h2>

              <p className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {activity.organization}
              </p>

              {activity.role && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  Peran: <span className="text-zinc-800 dark:text-zinc-200">{activity.role}</span>
                </p>
              )}
            </div>

            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#232328] border border-zinc-200 dark:border-[#323238] flex items-center justify-center shrink-0 shadow-xs">
              <Users2 className="w-6 h-6 text-[#800020] dark:text-[#ffb2b6]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-zinc-200/60 dark:border-[#27272a] text-xs">
            <div>
              <span className="text-[11px] text-zinc-400">Periode Waktu:</span>
              <p className="font-semibold text-zinc-800 dark:text-zinc-200 font-geist">
                {startDateFormatted} — {endDateFormatted}
              </p>
            </div>
            <div>
              <span className="text-[11px] text-zinc-400">Lokasi / Kampus:</span>
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                {activity.location || "Kampus"}
              </p>
            </div>
          </div>
        </div>

        {/* Attachment Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-500" />
              Berkas Lampiran (SK / Sertifikat / Dokumentasi)
            </h4>
            {activity.attachmentUrl && (
              <a
                href={activity.attachmentUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-medium"
              >
                <Download className="w-3.5 h-3.5" /> Unduh Lampiran
              </a>
            )}
          </div>

          {activity.attachmentUrl ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#111114] p-4 flex flex-col items-center justify-center overflow-hidden">
              {isImage && (
                <div className="relative group max-h-[320px] overflow-hidden rounded-xl">
                  <img
                    src={activity.attachmentUrl}
                    alt={activity.title}
                    className="max-h-[320px] object-contain rounded-xl shadow-md"
                  />
                  <a
                    href={activity.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white text-xs font-medium"
                  >
                    <Maximize2 className="w-4 h-4" /> Buka Ukuran Penuh
                  </a>
                </div>
              )}

              {isPdf && (
                <div className="flex flex-col items-center gap-3 py-6">
                  <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">
                      Dokumen Format PDF Terlampir
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Surat Keputusan (SK) / Sertifikat Kepanitiaan Resmi.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <a
                      href={activity.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-[#800020] hover:bg-[#6b081e] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Buka Dokumen PDF
                    </a>
                  </div>
                </div>
              )}

              {!isImage && !isPdf && (
                <div className="flex items-center gap-3 p-3">
                  <FileText className="w-6 h-6 text-zinc-400" />
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">
                    Berkas tersedia: {activity.attachmentUrl}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl border border-dashed border-zinc-200 dark:border-[#27272a] text-center text-xs text-zinc-400">
              Belum ada berkas lampiran atau sertifikat bukti yang diunggah untuk kegiatan ini.
            </div>
          )}
        </div>

        {/* Documentation Link */}
        {activity.linkUrl && (
          <div className="p-3.5 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-zinc-400">
                Tautan Dokumentasi Online
              </span>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 truncate max-w-sm">
                {activity.linkUrl}
              </p>
            </div>
            <a
              href={activity.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-[#25252a] hover:bg-zinc-200 dark:hover:bg-[#303036] text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Buka Tautan
            </a>
          </div>
        )}

        {/* Description */}
        {activity.description && (
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              Deskripsi Tanggung Jawab &amp; Capaian
            </h4>
            {isRichText(activity.description) ? (
              <div
                className="rich-text-content p-4 rounded-xl bg-zinc-50 dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans space-y-2.5"
                dangerouslySetInnerHTML={{ __html: activity.description }}
              />
            ) : (
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {activity.description}
              </div>
            )}
          </div>
        )}

        {/* Skills */}
        {skillsList.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              Kompetensi &amp; Soft-Skill yang Diasah
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {skillsList.map((skill, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-[#222227] text-zinc-700 dark:text-zinc-300 text-[11px] font-medium border border-zinc-200 dark:border-[#2e2e34]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

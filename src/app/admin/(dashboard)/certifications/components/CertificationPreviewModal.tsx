"use client";

import React, { useState } from "react";
import {
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Download,
  FileText,
  ShieldCheck,
  Sparkles,
  Tag,
  Maximize2,
  ZoomIn,
  Eye,
} from "lucide-react";
import { Modal, Button, Badge } from "@/components/ui";
import { toast } from "@/components/ui/Toast";
import { CertificationItem } from "../types";
import { formatSmartDateHuman } from "@/lib/date-utils";

interface CertificationPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  cert: CertificationItem | null;
  onEdit: (cert: CertificationItem) => void;
}

export function CertificationPreviewModal({
  isOpen,
  onClose,
  cert,
  onEdit,
}: CertificationPreviewModalProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [previewSize, setPreviewSize] = useState<"compact" | "standard" | "expanded">("standard");

  if (!cert) return null;

  const cleanUrl = cert.fileUrl ? cert.fileUrl.split("?")[0].split("#")[0].toLowerCase() : "";
  const isPdf = cleanUrl.endsWith(".pdf") || Boolean(cert.fileUrl?.toLowerCase().includes(".pdf"));
  const isImage =
    Boolean(
      cleanUrl &&
        (cleanUrl.endsWith(".png") ||
          cleanUrl.endsWith(".jpg") ||
          cleanUrl.endsWith(".jpeg") ||
          cleanUrl.endsWith(".webp") ||
          cleanUrl.endsWith(".svg") ||
          cleanUrl.endsWith(".gif"))
    ) || Boolean(cert.fileUrl?.startsWith("data:image/"));

  const hasRichDescription = cert.description ? /<[a-z][\s\S]*>/i.test(cert.description) : false;

  const previewHeights = {
    compact: "h-64",
    standard: "h-96",
    expanded: "h-[540px]",
  };

  const handleCopyCredential = () => {
    if (!cert.credentialId) return;
    navigator.clipboard.writeText(cert.credentialId);
    setCopiedId(true);
    toast.success("ID Kredensial berhasil disalin ke papan klip!");
    setTimeout(() => setCopiedId(false), 2000);
  };

  const issueDateFormatted = formatSmartDateHuman(cert.issueDate, "id");

  const expiryDateFormatted = cert.doesNotExpire
    ? "Berlaku Selamanya (Tidak Ada Kedaluwarsa)"
    : cert.expiryDate
    ? formatSmartDateHuman(cert.expiryDate, "id")
    : "Tidak Ditentukan";

  const skillsList = cert.skills
    ? cert.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Detail & Verifikasi Kredensial"
      description="Inspeksi data sertifikat resmi, kelengkapan berkas bukti, dan tautan validasi."
      maxWidth="xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Buka Laman Kredensial Resmi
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
                onEdit(cert);
              }}
            >
              Edit Sertifikasi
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
        {/* Header Ribbon Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-zinc-50 to-zinc-100/60 dark:from-[#1b1b1f] dark:to-[#141416] border border-zinc-200 dark:border-[#27272a] relative overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase border shadow-xs ${
                  cert.type === "COURSE"
                    ? "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800"
                    : cert.type === "BOOTCAMP"
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                    : cert.type === "WORKSHOP"
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                    : "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800"
                }`}>
                  {cert.type === "COURSE"
                    ? "Kursus"
                    : cert.type === "BOOTCAMP"
                    ? "Bootcamp"
                    : cert.type === "WORKSHOP"
                    ? "Workshop"
                    : "Sertifikasi Profesi"}
                </span>
                {cert.category && (
                  <Badge variant="zinc" className="text-[10px] uppercase font-mono">
                    {cert.category}
                  </Badge>
                )}
                {cert.isFeatured && (
                  <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px]">
                    <Sparkles className="w-3 h-3 mr-1" /> Unggulan
                  </Badge>
                )}
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px]">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Kredensial Valid
                </Badge>
              </div>

              <h2 className="text-lg font-bold text-zinc-900 dark:text-white leading-snug">
                {cert.name}
              </h2>

              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />
                {cert.issuer}
              </p>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#232328] border border-zinc-200 dark:border-[#323238] flex items-center justify-center shrink-0 shadow-xs">
              <Award className="w-6 h-6 text-[#800020] dark:text-[#ffb2b6]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-zinc-200/60 dark:border-[#27272a] text-xs">
            <div>
              <span className="text-[11px] text-zinc-400">Tanggal Terbit:</span>
              <p className="font-semibold text-zinc-800 dark:text-zinc-200 font-geist">
                {issueDateFormatted}
              </p>
            </div>
            <div>
              <span className="text-[11px] text-zinc-400">Masa Berlaku:</span>
              <p className="font-semibold text-zinc-800 dark:text-zinc-200 font-geist">
                {expiryDateFormatted}
              </p>
            </div>
          </div>
        </div>

        {/* Credential ID & Verification Section */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Informasi Validasi Kredensial
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Credential ID Card */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                  Nomor / ID Kredensial
                </span>
                <p className="text-xs font-mono font-bold text-zinc-900 dark:text-white mt-1 break-all">
                  {cert.credentialId || "Tidak dicantumkan"}
                </p>
              </div>

              {cert.credentialId && (
                <button
                  type="button"
                  onClick={handleCopyCredential}
                  className="mt-3 flex items-center gap-1.5 text-xs text-[#800020] dark:text-[#ffb2b6] hover:underline font-medium cursor-pointer self-start"
                >
                  {copiedId ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> Disalin!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Salin ID Kredensial
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Verification Link Card */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                  Tautan Verifikasi Resmi
                </span>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 truncate">
                  {cert.credentialUrl ? (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-600 dark:text-purple-400 hover:underline"
                    >
                      {cert.credentialUrl}
                    </a>
                  ) : (
                    "Tidak ada tautan verifikasi eksternal"
                  )}
                </p>
              </div>

              {cert.credentialUrl && (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 hover:underline font-medium self-start"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka Halaman Verifikasi
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Document Attachment Preview & Sizing Controls */}
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-500" />
              Berkas Lampiran Dokumen
            </h4>

            {cert.fileUrl && (
              <div className="flex items-center gap-2">
                {/* Sizing Toggles */}
                <div className="flex items-center gap-1 bg-zinc-100 dark:bg-[#202025] p-0.5 rounded-lg border border-zinc-200 dark:border-[#2e2e34]">
                  <button
                    type="button"
                    onClick={() => setPreviewSize("compact")}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer ${
                      previewSize === "compact"
                        ? "bg-white dark:bg-[#2b2b32] text-zinc-900 dark:text-white shadow-xs font-semibold"
                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    Ringkas
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewSize("standard")}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer ${
                      previewSize === "standard"
                        ? "bg-white dark:bg-[#2b2b32] text-zinc-900 dark:text-white shadow-xs font-semibold"
                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    Standar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewSize("expanded")}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer ${
                      previewSize === "expanded"
                        ? "bg-white dark:bg-[#2b2b32] text-zinc-900 dark:text-white shadow-xs font-semibold"
                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    Penuh
                  </button>
                </div>

                <a
                  href={cert.fileUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-medium ml-1"
                >
                  <Download className="w-3.5 h-3.5" /> Unduh
                </a>
              </div>
            )}
          </div>

          {cert.fileUrl ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#111114] p-3 sm:p-4 flex flex-col gap-3">
              {/* PDF Viewer */}
              {isPdf && (
                <div className="flex flex-col gap-2 w-full">
                  <div className="flex items-center justify-between text-xs pb-1">
                    <span className="font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" /> Dokumen Format PDF Terlampir
                    </span>
                    <a
                      href={cert.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Buka Tab Baru
                    </a>
                  </div>

                  <div
                    className={`w-full ${previewHeights[previewSize]} rounded-xl overflow-hidden border border-zinc-300 dark:border-zinc-800 bg-zinc-900 shadow-sm relative transition-all duration-300`}
                  >
                    <iframe
                      src={`${cert.fileUrl}#toolbar=0&navpanes=0`}
                      title={cert.name}
                      className="w-full h-full border-none"
                    />
                  </div>
                </div>
              )}

              {/* Image Viewer */}
              {isImage && (
                <div
                  className={`w-full ${previewHeights[previewSize]} rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-black/40 flex items-center justify-center relative group transition-all duration-300`}
                >
                  <img
                    src={cert.fileUrl}
                    alt={cert.name}
                    className="max-h-full max-w-full object-contain mx-auto rounded-lg shadow-sm"
                  />
                  <a
                    href={cert.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white text-xs font-medium backdrop-blur-xs"
                  >
                    <Maximize2 className="w-4 h-4" /> Buka Ukuran Penuh
                  </a>
                </div>
              )}

              {!isImage && !isPdf && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a]">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-zinc-400" />
                    <span className="text-xs text-zinc-700 dark:text-zinc-300">
                      Berkas lampiran dokumen tersedia
                    </span>
                  </div>
                  <a
                    href={cert.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Buka Berkas
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl border border-dashed border-zinc-200 dark:border-[#27272a] text-center text-xs text-zinc-400">
              Belum ada berkas scan/dokumen digital yang diunggah untuk sertifikasi ini.
            </div>
          )}
        </div>

        {/* Skills & Description */}
        {skillsList.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
              Keahlian &amp; Topik yang Dikuasai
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

        {cert.description && (
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              Deskripsi / Ringkasan Materi
            </h4>
            {hasRichDescription ? (
              <div
                className="rich-text-content text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] space-y-2 font-sans"
                dangerouslySetInnerHTML={{ __html: cert.description }}
              />
            ) : (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-wrap p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a]">
                {cert.description}
              </p>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

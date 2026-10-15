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
} from "lucide-react";
import { Modal, Button, Badge } from "@/components/ui";
import { toast } from "@/components/ui/Toast";
import { CertificationItem } from "../types";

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

  if (!cert) return null;

  const isPdf = cert.fileUrl?.toLowerCase().endsWith(".pdf");
  const isImage =
    cert.fileUrl &&
    (cert.fileUrl.toLowerCase().endsWith(".png") ||
      cert.fileUrl.toLowerCase().endsWith(".jpg") ||
      cert.fileUrl.toLowerCase().endsWith(".jpeg") ||
      cert.fileUrl.toLowerCase().endsWith(".webp"));

  const handleCopyCredential = () => {
    if (!cert.credentialId) return;
    navigator.clipboard.writeText(cert.credentialId);
    setCopiedId(true);
    toast.success("ID Kredensial berhasil disalin ke papan klip!");
    setTimeout(() => setCopiedId(false), 2000);
  };

  const issueDateFormatted = new Date(cert.issueDate).toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const expiryDateFormatted = cert.doesNotExpire
    ? "Berlaku Selamanya (Tidak Ada Kedaluwarsa)"
    : cert.expiryDate
    ? new Date(cert.expiryDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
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

        {/* Document Attachment Preview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-500" />
              Berkas Lampiran Sertifikat
            </h4>
            {cert.fileUrl && (
              <a
                href={cert.fileUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-medium"
              >
                <Download className="w-3.5 h-3.5" /> Unduh Berkas
              </a>
            )}
          </div>

          {cert.fileUrl ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#111114] p-4 flex flex-col items-center justify-center overflow-hidden">
              {isImage && (
                <div className="relative group max-h-[320px] overflow-hidden rounded-xl">
                  <img
                    src={cert.fileUrl}
                    alt={cert.name}
                    className="max-h-[320px] object-contain rounded-xl shadow-md"
                  />
                  <a
                    href={cert.fileUrl}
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
                      Klik tombol di bawah untuk melihat dokumen langsung di peramban.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <a
                      href={cert.fileUrl}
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
                    Berkas lampiran tersedia: {cert.fileUrl}
                  </span>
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
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-wrap">
              {cert.description}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}

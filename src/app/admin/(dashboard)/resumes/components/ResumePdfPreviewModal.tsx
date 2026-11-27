"use client";

import React, { useState, useTransition } from "react";
import {
  FileText,
  Download,
  ExternalLink,
  Star,
  HardDrive,
  Clock,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { Modal, Button, Badge, Tooltip, toast } from "@/components/ui";
import { ResumeItem } from "./ResumeCard";
import { setPrimaryResumeAction } from "../actions";

interface ResumePdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeItem | null;
  onPrimaryChanged?: (id: number) => void;
}

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDate(dateInput: Date | string) {
  const d = new Date(dateInput);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function ResumePdfPreviewModal({
  isOpen,
  onClose,
  resume,
  onPrimaryChanged,
}: ResumePdfPreviewModalProps) {
  const [isSettingPrimary, startPrimaryTransition] = useTransition();

  if (!resume) return null;

  const handleSetPrimary = () => {
    if (resume.isPrimary) return;

    startPrimaryTransition(async () => {
      const res = await setPrimaryResumeAction(resume.id);
      if (res.success) {
        toast.success(`Versi "${resume.title}" berhasil diatur sebagai CV utama publik.`);
        if (onPrimaryChanged) onPrimaryChanged(resume.id);
      } else {
        toast.error(res.error || "Gagal mengatur CV utama.");
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="5xl"
      variant="dialog"
      title={
        <div className="flex items-center gap-2.5 min-w-0 pr-4">
          <div className="w-8 h-8 rounded-lg bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0 border border-[#800020]/20">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold font-geist text-zinc-900 dark:text-white truncate">
                {resume.title}
              </h3>
              {resume.isPrimary && (
                <Badge variant="emerald" size="sm">
                  UTAMA PUBLIK
                </Badge>
              )}
              {resume.versionTag && (
                <Badge variant="zinc" size="sm">
                  {resume.versionTag}
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans truncate">
              {resume.fileName} • {formatBytes(resume.fileSize)} • Diunggah {formatDate(resume.createdAt)}
            </p>
          </div>
        </div>
      }
      headerExtra={
        <div className="flex items-center gap-2 shrink-0">
          {!resume.isPrimary && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={handleSetPrimary}
              disabled={isSettingPrimary}
              leftIcon={<Star className="w-3.5 h-3.5 text-amber-500" />}
            >
              {isSettingPrimary ? "Mengatur..." : "Jadikan Utama"}
            </Button>
          )}

          <a
            href={resume.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <Button
              type="button"
              variant="secondary"
              size="xs"
              leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              Buka Tab Baru
            </Button>
          </a>

          <a
            href={resume.fileUrl}
            download={resume.fileName}
            className="shrink-0"
          >
            <Button
              type="button"
              variant="primary"
              size="xs"
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              Unduh
            </Button>
          </a>
        </div>
      }
      bodyClassName="p-0 overflow-hidden"
    >
      <div className="flex flex-col h-[75vh] w-full bg-zinc-900 select-none">
        {/* PDF Iframe Viewer Container */}
        <div className="relative flex-1 w-full h-full bg-zinc-950">
          <iframe
            src={`${resume.fileUrl}#view=FitH&toolbar=1`}
            title={`Pratinjau PDF: ${resume.title}`}
            className="w-full h-full border-0"
          />
        </div>

        {/* Footer Details Strip */}
        {resume.description && (
          <div className="p-3 bg-zinc-900 border-t border-zinc-800 text-xs text-zinc-300 flex items-center justify-between gap-4 shrink-0 font-sans">
            <div className="flex items-center gap-2 truncate">
              <span className="font-bold text-zinc-400 shrink-0 font-geist">Catatan Versi:</span>
              <span className="truncate">{resume.description}</span>
            </div>
            <span className="text-[11px] font-mono text-zinc-400 shrink-0">
              {resume.downloadCount}x diunduh publik
            </span>
          </div>
        )}
      </div>
    </Modal>
  );
}

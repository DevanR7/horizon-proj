"use client";

import React from "react";
import { Edit2, CheckCircle2, Globe, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Modal, Button } from "@/components/ui";
import { PillarItem } from "../types";
import { renderPillarOrStepIcon } from "./iconMap";

interface PillarPreviewModalProps {
  pillar: PillarItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (item: PillarItem) => void;
}

export function PillarPreviewModal({
  pillar,
  isOpen,
  onClose,
  onEdit,
}: PillarPreviewModalProps) {
  if (!pillar) return null;

  const specsList = pillar.specs
    ? pillar.specs
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
    : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Pratinjau Pilar Kapabilitas"
      description="Tampilan detail pilar arsitektur sesuai presentasi halaman publik /about."
      maxWidth="lg"
    >
      <div className="space-y-5 text-xs font-sans">
        {/* Header Strip */}
        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a]">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            {renderPillarOrStepIcon(pillar.iconName, "w-6 h-6")}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-geist text-xs font-bold px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                Posisi #{pillar.order}
              </span>
              <span className="font-sans text-[10px] text-zinc-400">
                Ikon: {pillar.iconName || "Cpu"}
              </span>
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white font-geist">
              {pillar.title}
            </h3>
          </div>
        </div>

        {/* Description Section */}
        <div className="space-y-1.5">
          <span className="font-geist text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
            Deskripsi Arsitektur &amp; Filosofi Rekayasa
          </span>
          <div className="p-4 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] text-zinc-700 dark:text-zinc-300 text-xs sm:text-sm leading-relaxed">
            {pillar.description}
          </div>
        </div>

        {/* Specifications Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-zinc-400 font-geist text-[10px] uppercase tracking-wider">
            <span>Spesifikasi Kunci ({specsList.length} Poin)</span>
          </div>

          {specsList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {specsList.map((spec, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] text-zinc-700 dark:text-zinc-300 font-sans text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span className="font-medium">{spec}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 text-zinc-400 italic">
              Tidak ada spesifikasi kunci.
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-[#27272a] flex items-center justify-between">
          <Link
            href="/about"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-purple-600 dark:text-purple-400 font-geist text-xs hover:underline"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Lihat di Halaman /about</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(pillar);
              }}
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              Edit Pilar
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

"use client";

import React from "react";
import {
  ExternalLink,
  Edit3,
  CheckCircle2,
  XCircle,
  Sparkles,
  Copy,
  Globe,
  Share2,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import { Modal, Button, Badge, SocialIcon, toast } from "@/components/ui";
import { SocialLinkItem, SOCIAL_PLATFORM_PRESETS } from "@/types/social";
import { useLanguage } from "@/context/LanguageContext";

interface SocialDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: SocialLinkItem | null;
  onEdit: (item: SocialLinkItem) => void;
}

export function SocialDetailModal({
  isOpen,
  onClose,
  item,
  onEdit,
}: SocialDetailModalProps) {
  const { t } = useLanguage();
  const sDict = t.admin.social;

  if (!item) return null;

  const preset =
    SOCIAL_PLATFORM_PRESETS.find((p) => p.key === item.platform) ||
    SOCIAL_PLATFORM_PRESETS[0];

  const handleCopyUrl = () => {
    if (!item.url) return;
    navigator.clipboard.writeText(item.url);
    toast.success("URL tautan berhasil disalin ke clipboard!");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6]">
            <SocialIcon platform={item.platform} className="w-4 h-4" />
          </div>
          <div>
            <span>{sDict.modalDetailTitle}</span>
            <span className="hidden sm:inline-block ml-2 text-xs font-normal text-zinc-400 font-mono">
              ({item.platform})
            </span>
          </div>
        </div>
      }
      description={sDict.modalDetailDesc}
      maxWidth="xl"
      footer={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Kunjungi Akun Publik
              </a>
            )}
          </div>
          <div className="flex items-center gap-2.5 ml-auto w-full sm:w-auto justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              leftIcon={<Edit3 className="w-3.5 h-3.5" />}
              className="w-full sm:w-auto"
            >
              {sDict.btnEdit} Tautan
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onClose}
              className="w-full sm:w-auto min-w-[90px]"
            >
              Tutup
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5 pt-1 font-sans">
        {/* Ribbon Header Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-zinc-50 to-zinc-100/70 dark:from-[#17171b] dark:to-[#121215] border border-zinc-200 dark:border-[#27272a] shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={item.isEnabled ? "emerald" : "zinc"}
                  size="sm"
                  pulseDot={item.isEnabled}
                >
                  {item.isEnabled ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Aktif di Portofolio
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <XCircle className="w-3 h-3" /> Disembunyikan
                    </span>
                  )}
                </Badge>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono uppercase bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold">
                  {item.platform}
                </span>
              </div>

              <h2 className="text-lg font-bold font-geist text-zinc-900 dark:text-white truncate">
                {item.label}
              </h2>

              {item.username && (
                <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 font-mono flex items-center gap-1.5">
                  Handle: {item.username}
                </p>
              )}
            </div>

            <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#1e1e24] border border-zinc-200 dark:border-[#2f2f38] flex items-center justify-center shrink-0 shadow-xs text-zinc-800 dark:text-white">
              <SocialIcon platform={item.platform} className="w-7 h-7" />
            </div>
          </div>

          {/* Quick URL Box */}
          <div className="mt-4 pt-3.5 border-t border-zinc-200/70 dark:border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">
                Target URL Terverifikasi
              </span>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-zinc-700 dark:text-zinc-200 hover:text-[#800020] dark:hover:text-[#ffb2b6] truncate block underline decoration-dotted mt-0.5"
              >
                {item.url}
              </a>
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyUrl}
                leftIcon={<Copy className="w-3.5 h-3.5" />}
              >
                Salin URL
              </Button>
            </div>
          </div>
        </div>

        {/* Integration Scope Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2 mb-1.5">
              <Globe className="w-4 h-4 text-sky-500" />
              <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white">
                Visibilitas Footer &amp; Running Bar
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {item.isEnabled
                ? "Tautan ini muncul secara publik pada Footer bar, menu navigasi mobile, dan tautan jejaring sosial utama."
                : "Tautan sedang nonaktif dan tidak akan tampil untuk pengunjung situs."}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a]">
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold font-geist text-zinc-900 dark:text-white">
                Halaman Kontak (/contact)
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Tercantum dalam matriks kanal komunikasi di halaman kontak resmi portofolio untuk mempermudah calon klien dan kolaborator.
            </p>
          </div>
        </div>

        {/* Technical Metadata Table */}
        <div className="rounded-xl border border-zinc-200 dark:border-[#27272a] overflow-hidden">
          <div className="px-4 py-2.5 bg-zinc-100/60 dark:bg-[#18181c] border-b border-zinc-200 dark:border-[#27272a] text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 font-geist">
            Rincian Teknis Objek (Payload Snapshot)
          </div>
          <div className="divide-y divide-zinc-200/70 dark:divide-[#27272a] bg-white dark:bg-[#131316] text-xs">
            <div className="px-4 py-2.5 flex items-center justify-between">
              <span className="text-zinc-400 font-mono text-[11px]">Internal Item ID</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300 text-[11px] font-semibold">{item.id}</span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between">
              <span className="text-zinc-400 font-mono text-[11px]">Platform Key</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300 text-[11px]">{item.platform}</span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between">
              <span className="text-zinc-400 font-mono text-[11px]">Brand Preset Name</span>
              <span className="font-medium text-zinc-800 dark:text-zinc-200">{preset.name}</span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between">
              <span className="text-zinc-400 font-mono text-[11px]">Icon Identifier</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300 text-[11px]">{item.icon || item.platform}</span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between">
              <span className="text-zinc-400 font-mono text-[11px]">State / Enabled Flag</span>
              <Badge variant={item.isEnabled ? "emerald" : "zinc"} size="sm">
                {item.isEnabled ? "TRUE (Live)" : "FALSE (Draft)"}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

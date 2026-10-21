"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  Globe,
  ExternalLink,
  Edit,
  Layers,
  Calendar,
  Compass,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { formatSmartDateHuman } from "@/lib/date-utils";
import { PartnerItem, PARTNER_TYPE_BADGES } from "../types";

interface PartnerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  partner: PartnerItem | null;
}

export function PartnerDetailModal({
  isOpen,
  onClose,
  partner,
}: PartnerDetailModalProps) {
  if (!isOpen || !partner) return null;

  const badge = PARTNER_TYPE_BADGES[partner.type] || PARTNER_TYPE_BADGES.CLIENT;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
          <span>{partner.name}</span>
        </div>
      }
      description="Ringkasan profil klien, sektor industri, dan ruang lingkup kolaborasi."
      footer={
        <div className="flex items-center justify-between w-full">
          <Link href={`/admin/clients/${partner.id}`} onClick={onClose}>
            <Button variant="ghost" size="sm">
              Buka Halaman Penuh &rarr;
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Tutup
            </Button>
            <Link href={`/admin/clients/${partner.id}/edit`} onClick={onClose}>
              <Button variant="primary" size="sm" leftIcon={<Edit className="w-3.5 h-3.5" />}>
                Edit Klien
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-4 pt-1">
        {/* Logo and Header */}
        <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/70 dark:border-[#27272a]">
          <div className="w-14 h-14 rounded-xl bg-white dark:bg-[#18181b] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-center p-2 overflow-hidden shrink-0">
            {partner.logoUrl ? (
              <img
                src={partner.logoUrl}
                alt={partner.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="font-bold text-sm text-[#8f663c] dark:text-[#e9bf93]">
                {partner.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${badge.bg} ${badge.text} ${badge.border}`}>
                {badge.label}
              </span>
              <span className="text-[10px] font-mono text-zinc-400">
                #{partner.order} • {partner.isFeatured ? "Showcase Aktif" : "Disembunyikan"}
              </span>
            </div>
            {partner.industry && (
              <p className="text-xs font-mono text-[#8f663c] dark:text-[#e9bf93]">
                {partner.industry}
              </p>
            )}
          </div>
        </div>

        {/* Scope of Work */}
        {partner.projectScope && (
          <div>
            <span className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              Ruang Lingkup (Scope)
            </span>
            <div className="p-3 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200/60 dark:border-purple-800/40 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              {partner.projectScope}
            </div>
          </div>
        )}

        {/* Description */}
        {partner.description && (
          <div>
            <span className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              Uraian Kolaborasi
            </span>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-[#202024] p-3 rounded-xl border border-zinc-200/60 dark:border-[#27272a]">
              {partner.description}
            </p>
          </div>
        )}

        {/* Website link */}
        {partner.websiteUrl && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/60 dark:border-[#27272a]">
            <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
              <Globe className="w-3.5 h-3.5 text-zinc-400" />
              <span className="truncate max-w-[240px]">{partner.websiteUrl}</span>
            </div>
            <a
              href={partner.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Kunjungi</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        {/* Dates */}
        {partner.startDate && (
          <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono pt-1">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            <span>
              {formatSmartDateHuman(partner.startDate, "id")} —{" "}
              {partner.endDate ? formatSmartDateHuman(partner.endDate, "id") : "Sekarang"}
            </span>
          </div>
        )}
      </div>
    </Modal>
  );
}

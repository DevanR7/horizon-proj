"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  Globe,
  ExternalLink,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Layers,
  Calendar,
  Copy,
  Plus,
} from "lucide-react";
import { AdminActionMenu } from "@/components/admin/AdminActionMenu";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { AdminTableCheckbox } from "@/components/admin/AdminTableCheckbox";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tooltip } from "@/components/ui/Tooltip";
import { formatSmartDateHuman } from "@/lib/date-utils";
import { stripHtml } from "@/lib/utils";
import {
  PartnerItem,
  PARTNER_TYPE_LABELS,
  PARTNER_TYPE_BADGE_VARIANTS,
} from "../types";

interface PartnerCardViewProps {
  partners: PartnerItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onToggleFeatured: (partner: PartnerItem) => void;
  onDuplicate: (partner: PartnerItem) => void;
  onDelete: (partner: PartnerItem) => void;
  onOpenCreate?: () => void;
}

export function PartnerCardView({
  partners,
  selectedIds = [],
  onSelectRow,
  onToggleFeatured,
  onDuplicate,
  onDelete,
  onOpenCreate,
}: PartnerCardViewProps) {
  if (partners.length === 0) {
    return (
      <AdminEmptyState
        icon={<Building2 className="w-6 h-6 text-zinc-400" />}
        title="Belum Ada Klien / Mitra"
        description="Belum ada data klien atau partner yang cocok dengan kriteria pencarian dan filter aktif."
        action={
          onOpenCreate ? (
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenCreate}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Tambah Klien Baru
            </Button>
          ) : (
            <Link href="/admin/clients/create">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Tambah Klien Baru
              </Button>
            </Link>
          )
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {partners.map((partner) => {
        const badgeVariant = PARTNER_TYPE_BADGE_VARIANTS[partner.type] || "emerald";
        const isSelected = selectedIds.includes(partner.id);

        return (
          <div
            key={partner.id}
            className={`group rounded-2xl bg-white dark:bg-[#18181b] border shadow-xs hover:border-[#800020]/50 hover:shadow-md transition-all duration-200 flex flex-col justify-between p-5 ${
              isSelected
                ? "border-[#800020] ring-2 ring-[#800020]/20 bg-rose-50/20 dark:bg-[#6b081e]/10"
                : "border-zinc-200/90 dark:border-[#27272a]"
            }`}
          >
            <div>
              {/* Header: Logo, Type Badge & Action Menu */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <Link
                  href={`/admin/clients/${partner.id}`}
                  className="w-12 h-12 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform"
                >
                  {partner.logoUrl ? (
                    <img
                      src={partner.logoUrl}
                      alt={partner.name}
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <span className="font-bold text-sm text-sky-600 dark:text-sky-400">
                      {partner.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </Link>

                <div className="flex items-center gap-1.5">
                  <Badge variant={badgeVariant} size="sm">
                    {PARTNER_TYPE_LABELS[partner.type]}
                  </Badge>

                  {/* Toggle Featured Button with Tooltip */}
                  <Tooltip
                    content={
                      partner.isFeatured
                        ? "Aktif di Showcase (Klik untuk sembunyikan)"
                        : "Disembunyikan (Klik untuk tampilkan)"
                    }
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(partner)}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] cursor-pointer ${
                        partner.isFeatured
                          ? "text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/20"
                          : "text-zinc-400 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800"
                      }`}
                    >
                      {partner.isFeatured ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </Tooltip>

                  {/* Three-dots Action Menu */}
                  <AdminActionMenu
                    mode="dots"
                    size="sm"
                    variant="ghost"
                    align="end"
                    ariaLabel={`Aksi untuk ${partner.name}`}
                    items={[
                      {
                        label: "Lihat Detail Klien",
                        icon: <Eye className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />,
                        href: `/admin/clients/${partner.id}`,
                      },
                      {
                        label: "Edit Informasi",
                        icon: <Edit className="w-4 h-4 text-zinc-500" />,
                        href: `/admin/clients/${partner.id}/edit`,
                      },
                      {
                        label: "Duplikasi Data",
                        icon: <Copy className="w-4 h-4 text-zinc-500" />,
                        onClick: () => onDuplicate(partner),
                      },
                      ...(partner.websiteUrl
                        ? [
                            {
                              label: "Buka Website Klien",
                              icon: <ExternalLink className="w-4 h-4 text-zinc-500" />,
                              href: partner.websiteUrl,
                              external: true,
                            },
                          ]
                        : []),
                      {
                        label: partner.isFeatured ? "Sembunyikan dari Web" : "Tampilkan di Showcase",
                        icon: partner.isFeatured ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />,
                        onClick: () => onToggleFeatured(partner),
                      },
                      {
                        label: "Hapus Data",
                        icon: <Trash2 className="w-4 h-4" />,
                        variant: "danger",
                        onClick: () => onDelete(partner),
                      },
                    ]}
                  />
                </div>
              </div>

              {/* Title & Industry */}
              <Link href={`/admin/clients/${partner.id}`}>
                <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors line-clamp-1 mb-1">
                  {partner.name}
                </h3>
              </Link>

              {partner.industry && (
                <p className="text-xs font-mono text-sky-600 dark:text-sky-400 line-clamp-1 mb-3">
                  {partner.industry}
                </p>
              )}

              {/* Scope of Work */}
              {partner.projectScope && (
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/60 dark:border-[#27272a] text-xs text-zinc-700 dark:text-zinc-300 mb-3 flex items-start gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6] shrink-0 mt-0.5" />
                  <span className="line-clamp-2 leading-relaxed text-[11px] font-medium">
                    {partner.projectScope}
                  </span>
                </div>
              )}

              {/* Description snippet */}
              {stripHtml(partner.description).trim() && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed mb-4">
                  {stripHtml(partner.description)}
                </p>
              )}
            </div>

            {/* Bottom Row */}
            <div className="pt-3 border-t border-zinc-100 dark:border-[#27272a] flex items-center justify-between text-[11px]">
              {partner.websiteUrl ? (
                <Tooltip content={`Kunjungi: ${partner.websiteUrl}`}>
                  <a
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-500 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span className="truncate max-w-[150px]">
                      {partner.websiteUrl.replace(/^https?:\/\/(www\.)?/, "")}
                    </span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                </Tooltip>
              ) : partner.startDate ? (
                <div className="flex items-center gap-1.5 text-zinc-400 font-mono">
                  <Calendar className="w-3 h-3" />
                  <span>{formatSmartDateHuman(partner.startDate, "id", { shortMonth: true })}</span>
                </div>
              ) : (
                <span className="font-mono text-zinc-400">Urutan: #{partner.order}</span>
              )}

              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/clients/${partner.id}`}
                  className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline inline-flex items-center"
                >
                  <span>Detail</span>
                </Link>

                {onSelectRow && (
                  <div className="pl-2 ml-1 border-l border-zinc-200 dark:border-zinc-800 flex items-center">
                    <AdminTableCheckbox
                      checked={isSelected}
                      onChange={(checked) => onSelectRow(partner.id, checked)}
                      aria-label={`Pilih klien: ${partner.name}`}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

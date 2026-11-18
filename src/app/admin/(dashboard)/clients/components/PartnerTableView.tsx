"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Globe,
  ExternalLink,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  Plus,
  GripVertical,
} from "lucide-react";
import { AdminActionMenu } from "@/components/admin/AdminActionMenu";
import { AdminEmptyState } from "@/components/admin/AdminEmptyState";
import { AdminTableCheckbox } from "@/components/admin/AdminTableCheckbox";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tooltip } from "@/components/ui/Tooltip";
import {
  PartnerItem,
  PARTNER_TYPE_LABELS,
  PARTNER_TYPE_BADGE_VARIANTS,
} from "../types";

interface PartnerTableViewProps {
  partners: PartnerItem[];
  selectedIds?: number[];
  onSelectRow?: (id: number, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  onToggleFeatured: (partner: PartnerItem) => void;
  onDuplicate: (partner: PartnerItem) => void;
  onDelete: (partner: PartnerItem) => void;
  onOpenCreate?: () => void;
  onReorder?: (fromId: number, toId: number) => void;
}

export function PartnerTableView({
  partners,
  selectedIds = [],
  onSelectRow,
  onSelectAll,
  onToggleFeatured,
  onDuplicate,
  onDelete,
  onOpenCreate,
  onReorder,
}: PartnerTableViewProps) {
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  const isAllSelected =
    partners.length > 0 && partners.every((p) => selectedIds.includes(p.id));
  const isSomeSelected =
    partners.some((p) => selectedIds.includes(p.id)) && !isAllSelected;

  const handleDragStart = (e: React.DragEvent, id: number) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, id: number) => {
    e.preventDefault();
    if (draggedId !== id) {
      setDragOverId(id);
    }
  };

  const handleDrop = (e: React.DragEvent, toId: number) => {
    e.preventDefault();
    if (draggedId !== null && draggedId !== toId && onReorder) {
      onReorder(draggedId, toId);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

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
    <div className="rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-zinc-600 dark:text-zinc-300">
          <thead className="bg-zinc-50 dark:bg-[#202024] border-b border-zinc-200 dark:border-[#27272a] text-[11px] font-mono uppercase text-zinc-400">
            <tr>
              {onSelectAll && (
                <th className="py-3 px-3 w-10 text-center">
                  <div className="flex items-center justify-center">
                    <AdminTableCheckbox
                      checked={isAllSelected}
                      indeterminate={isSomeSelected}
                      onChange={(checked) => onSelectAll(checked)}
                      aria-label="Pilih semua klien di halaman ini"
                    />
                  </div>
                </th>
              )}
              {onReorder && <th className="py-3 px-2 w-8 text-center" />}
              <th className="py-3 px-3 w-12 text-center">#</th>
              <th className="py-3 px-4">Klien & Entitas</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Sektor / Industri</th>
              <th className="py-3 px-4">Ruang Lingkup Proyek</th>
              <th className="py-3 px-4 text-center">Showcase</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-[#27272a]">
            {partners.map((partner, idx) => {
              const badgeVariant =
                PARTNER_TYPE_BADGE_VARIANTS[partner.type] || "emerald";
              const isSelected = selectedIds.includes(partner.id);
              const isDragTarget = dragOverId === partner.id;

              return (
                <tr
                  key={partner.id}
                  draggable={Boolean(onReorder)}
                  onDragStart={(e) => handleDragStart(e, partner.id)}
                  onDragOver={(e) => handleDragOver(e, partner.id)}
                  onDragLeave={() => setDragOverId(null)}
                  onDrop={(e) => handleDrop(e, partner.id)}
                  className={`transition-colors ${
                    isDragTarget
                      ? "bg-purple-500/10 border-y-2 border-purple-500"
                      : isSelected
                      ? "bg-purple-50/50 dark:bg-purple-950/20"
                      : "hover:bg-zinc-50/80 dark:hover:bg-[#202024]/50"
                  }`}
                >
                  {/* Select Checkbox */}
                  {onSelectRow && (
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center">
                        <AdminTableCheckbox
                          checked={isSelected}
                          onChange={(checked) => onSelectRow(partner.id, checked)}
                          aria-label={`Pilih klien: ${partner.name}`}
                        />
                      </div>
                    </td>
                  )}

                  {/* Drag Handle */}
                  {onReorder && (
                    <td className="py-3 px-2 text-center text-zinc-400 cursor-grab active:cursor-grabbing">
                      <Tooltip content="Tahan & tarik untuk mengatur urutan">
                        <GripVertical className="w-3.5 h-3.5 mx-auto opacity-60 hover:opacity-100" />
                      </Tooltip>
                    </td>
                  )}

                  <td className="py-3 px-3 text-center font-mono text-zinc-400">
                    {partner.order ?? idx + 1}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/clients/${partner.id}`}
                        className="w-9 h-9 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/70 dark:border-[#27272a] flex items-center justify-center overflow-hidden shrink-0"
                      >
                        {partner.logoUrl ? (
                          <img
                            src={partner.logoUrl}
                            alt={partner.name}
                            className="w-full h-full object-contain p-1.5"
                          />
                        ) : (
                          <span className="font-bold text-xs text-sky-600 dark:text-sky-400">
                            {partner.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </Link>
                      <div>
                        <Link
                          href={`/admin/clients/${partner.id}`}
                          className="font-bold text-zinc-900 dark:text-zinc-100 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                        >
                          {partner.name}
                        </Link>
                        {partner.websiteUrl && (
                          <a
                            href={partner.websiteUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                          >
                            <span className="truncate max-w-[160px]">
                              {partner.websiteUrl.replace(/^https?:\/\/(www\.)?/, "")}
                            </span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={badgeVariant} size="sm">
                      {PARTNER_TYPE_LABELS[partner.type]}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {partner.industry || "-"}
                  </td>
                  <td className="py-3 px-4 text-[11px] text-zinc-700 dark:text-zinc-300 max-w-xs truncate">
                    {partner.projectScope || "-"}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Tooltip
                      content={
                        partner.isFeatured
                          ? "Aktif di showcase (Klik untuk sembunyikan)"
                          : "Disembunyikan (Klik untuk aktifkan)"
                      }
                    >
                      <button
                        type="button"
                        onClick={() => onToggleFeatured(partner)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono transition-colors ${
                          partner.isFeatured
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                            : "bg-zinc-100 text-zinc-400 border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700"
                        }`}
                      >
                        {partner.isFeatured ? (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Tampil</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Sembunyi</span>
                          </>
                        )}
                      </button>
                    </Tooltip>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Tooltip content="Lihat Detail">
                        <Link
                          href={`/admin/clients/${partner.id}`}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#202024] transition-colors inline-flex"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </Tooltip>

                      <Tooltip content="Edit Data">
                        <Link
                          href={`/admin/clients/${partner.id}/edit`}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#202024] transition-colors inline-flex"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                      </Tooltip>

                      <AdminActionMenu
                        mode="dots"
                        size="sm"
                        variant="ghost"
                        align="end"
                        ariaLabel={`Aksi baris ${partner.name}`}
                        items={[
                          {
                            label: "Lihat Detail Klien",
                            icon: <Eye className="w-4 h-4 text-purple-600 dark:text-purple-400" />,
                            href: `/admin/clients/${partner.id}`,
                          },
                          {
                            label: "Edit Informasi",
                            icon: <Edit className="w-4 h-4 text-zinc-500" />,
                            href: `/admin/clients/${partner.id}/edit`,
                          },
                          {
                            label: "Duplikasi",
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

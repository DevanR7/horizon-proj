"use client";

import React from "react";
import { Layers, Calendar } from "lucide-react";
import {
  Input,
  Textarea,
  DatePicker,
  ExpandableCard,
  Switch,
  Chip,
} from "@/components/ui";

export const SCOPE_SUGGESTIONS = [
  "Full-Stack Web App & Booking System",
  "ERP & Inventory Operations System",
  "Information Systems & Portal",
  "UI/UX Redesign & Brand Identity",
  "POS & Retail Cashier Engine",
  "API Integration & Workflow Automation",
  "Company Profile & Digital Showcase",
];

interface PartnerNarrativeCardProps {
  projectScope: string;
  setProjectScope: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  isOngoing: boolean;
  setIsOngoing: (val: boolean) => void;
}

export function PartnerNarrativeCard({
  projectScope,
  setProjectScope,
  description,
  setDescription,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  isOngoing,
  setIsOngoing,
}: PartnerNarrativeCardProps) {
  return (
    <>
      {/* Card 3: Ruang Lingkup Proyek & Deskripsi */}
      <ExpandableCard
        title="3. Cakupan Rekayasa & Uraian Solusi"
        description="Jelaskan ruang lingkup solusi perangkat lunak atau perancangan sistem yang Anda eksekusi."
        icon={<Layers className="w-4 h-4 text-amber-500" />}
        defaultExpanded={true}
      >
        <div className="space-y-4 pt-1">
          {/* Project Scope */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
              Ruang Lingkup Proyek (Project Scope)
            </label>
            <Input
              placeholder="Contoh: Full-Stack Web App, Booking Engine & Digital Identity"
              value={projectScope}
              onChange={(e) => setProjectScope(e.target.value)}
              leftIcon={<Layers className="w-4 h-4 text-zinc-400" />}
            />
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-[10px] text-zinc-400 font-medium">Contoh Scope:</span>
              {SCOPE_SUGGESTIONS.map((scope) => (
                <Chip
                  key={scope}
                  label={scope}
                  size="xs"
                  variant="zinc"
                  selected={projectScope.toLowerCase() === scope.toLowerCase()}
                  onClick={() => setProjectScope(scope)}
                />
              ))}
            </div>
          </div>

          {/* Deskripsi Kolaborasi */}
          <div>
            <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
              Uraian Kolaborasi & Dampak Solusi
            </label>
            <Textarea
              rows={4}
              placeholder="Deskripsikan latar belakang kerjasama, arsitektur yang dibangun, tantangan bisnis yang diselesaikan, atau hasil nyata yang diraih bersama klien ini..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
      </ExpandableCard>

      {/* Card 4: Linimasa & Durasi Kerjasama */}
      <ExpandableCard
        title="4. Linimasa & Durasi Kerjasama"
        description="Dokumentasikan waktu pelaksanaan proyek atau status kontrak yang masih berlangsung."
        icon={<Calendar className="w-4 h-4 text-sky-500" />}
        defaultExpanded={true}
      >
        <div className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DatePicker
              label="Tanggal Mulai Kerjasama"
              name="startDate"
              value={startDate}
              onChange={setStartDate}
              placeholder="YYYY-MM atau DD/MM/YYYY"
              helperText="Tanggal kick-off atau rilis pertama kerjasama."
            />

            <DatePicker
              label="Tanggal Selesai Kerjasama"
              name="endDate"
              value={isOngoing ? "" : endDate}
              onChange={setEndDate}
              disabled={isOngoing}
              placeholder="YYYY-MM atau DD/MM/YYYY"
              helperText={isOngoing ? "Kerjasama masih aktif berjalan." : "Tanggal serah terima proyek atau kontrak rampung."}
            />
          </div>

          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#202024] border border-zinc-200/80 dark:border-[#27272a] flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Kerjasama Masih Aktif / Berjalan (Ongoing)
              </span>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Centang jika Anda masih aktif mengelola sistem, maintenance, atau retainership untuk entitas ini.
              </p>
            </div>
            <Switch
              checked={isOngoing}
              onChange={(val: boolean) => {
                setIsOngoing(val);
                if (val) setEndDate("");
              }}
            />
          </div>
        </div>
      </ExpandableCard>
    </>
  );
}


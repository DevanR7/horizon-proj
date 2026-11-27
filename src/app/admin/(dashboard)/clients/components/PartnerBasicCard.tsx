"use client";

import React from "react";
import { Building2, Compass, Check } from "lucide-react";
import { Input, ExpandableCard, Badge, Chip } from "@/components/ui";
import {
  PartnerType,
  PARTNER_TYPE_OPTIONS,
} from "../types";

export const INDUSTRY_SUGGESTIONS = [
  "Lifestyle & Studio Grooming",
  "Trading & Logistics Distribution",
  "Higher Education & Technology",
  "Creative Media & Production",
  "F&B & Modern Retail",
  "Financial Technology & Banking",
  "Healthcare & Clinic Operations",
  "Software & Digital Agency",
];

interface PartnerBasicCardProps {
  name: string;
  setName: (val: string) => void;
  type: PartnerType;
  setType: (val: PartnerType) => void;
  industry: string;
  setIndustry: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function PartnerBasicCard({
  name,
  setName,
  type,
  setType,
  industry,
  setIndustry,
  errors,
  clearError,
}: PartnerBasicCardProps) {
  return (
    <ExpandableCard
      title="1. Identitas & Kategori Entitas"
      description="Tentukan nama resmi entitas dan klasifikasi hubungannya dengan portofolio Anda."
      icon={<Building2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
      defaultExpanded={true}
      badge={<Badge variant="burgundy" size="sm">Wajib Diisi</Badge>}
    >
      <div className="space-y-4 pt-1">
        {/* Nama Klien / Partner */}
        <div>
          <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
            Nama Klien / Perusahaan / Brand <span className="text-rose-500">*</span>
          </label>
          <Input
            id="partner-form-name"
            placeholder="Contoh: TangwinCut Hair Studio, UD. Trois Dinamika"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError("name");
            }}
            error={errors.name}
            required
            leftIcon={<Building2 className="w-4 h-4 text-zinc-400" />}
          />
        </div>

        {/* Type Selector (Cards / Tabs) */}
        <div>
          <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-2">
            Klasifikasi Entitas
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PARTNER_TYPE_OPTIONS.map((opt) => {
              const isSelected = type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] cursor-pointer ${
                    isSelected
                      ? "bg-rose-50/70 dark:bg-[#6b081e]/20 border-[#800020] text-[#800020] dark:text-[#ffb2b6] shadow-xs ring-1 ring-[#800020]/30"
                      : "bg-zinc-50/60 dark:bg-[#202024] border-zinc-200 dark:border-[#27272a] hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" />}
                  </div>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sektor Industri & Suggestion Chips */}
        <div>
          <label className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-1.5">
            Sektor Industri / Domain Bisnis
          </label>
          <Input
            placeholder="Contoh: Lifestyle & Studio Grooming, Industrial Logistics"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            leftIcon={<Compass className="w-4 h-4 text-zinc-400" />}
          />
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="text-[10px] text-zinc-400 font-medium">Saran Cepat:</span>
            {INDUSTRY_SUGGESTIONS.map((sug) => (
              <Chip
                key={sug}
                label={sug}
                size="xs"
                variant="zinc"
                selected={industry.toLowerCase() === sug.toLowerCase()}
                onClick={() => setIndustry(sug)}
              />
            ))}
          </div>
        </div>
      </div>
    </ExpandableCard>
  );
}


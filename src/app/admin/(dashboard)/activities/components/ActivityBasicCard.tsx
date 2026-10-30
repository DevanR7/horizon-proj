"use client";

import React from "react";
import { Users2, Building2 } from "lucide-react";
import {
  Input,
  CustomSelect,
  SelectOption,
  ExpandableCard,
  Chip,
} from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

export const ORG_SUGGESTIONS = [
  "Badan Eksekutif Mahasiswa (BEM)",
  "Himpunan Mahasiswa Jurusan (HIMA)",
  "Senat Mahasiswa (SM)",
  "Unit Kegiatan Mahasiswa (UKM)",
  "Komite Seminar & Workshop",
  "Laboratorium Komputer & Riset",
  "Kepanitiaan Masa Bimbingan Mahasiswa (Mabim)",
];

export const ROLE_SUGGESTIONS = [
  "Ketua / Koordinator Utama",
  "Wakil Ketua",
  "Sekretaris",
  "Bendahara",
  "Koordinator Divisi Acara",
  "Koordinator Divisi Humas & Publikasi",
  "Koordinator Divisi Logistik & Perlengkapan",
  "Asisten Praktikum / Dosen",
  "Anggota Tim Kreatif",
];

interface ActivityBasicCardProps {
  type: string;
  setType: (val: string) => void;
  title: string;
  setTitle: (val: string) => void;
  organization: string;
  setOrganization: (val: string) => void;
  role: string;
  setRole: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: any) => void;
  typeOptions: SelectOption[];
}

export function ActivityBasicCard({
  type,
  setType,
  title,
  setTitle,
  organization,
  setOrganization,
  role,
  setRole,
  errors,
  clearError,
  typeOptions,
}: ActivityBasicCardProps) {
  const { t } = useLanguage();

  return (
    <ExpandableCard
      title={t.admin.activities.tabIdentity}
      description={t.admin.activities.tabIdentityDesc}
      icon={<Users2 className="w-4 h-4 text-purple-600 dark:text-purple-400" />}
      badge={
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 font-mono">
          {t.admin.activities.requiredBadge}
        </span>
      }
      defaultExpanded={true}
    >
      {/* Kategori Kegiatan */}
      <div id="activity-page-type" className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {t.admin.activities.fieldCategory} <span className="text-rose-500">*</span>
        </label>
        <CustomSelect
          value={type}
          onChange={(val) => {
            setType(val);
            clearError("type");
          }}
          options={typeOptions}
        />
        {errors.type && (
          <p className="text-[11px] text-rose-500 mt-1">{errors.type}</p>
        )}
      </div>

      {/* Nama Posisi / Acara */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
          <span>
            {t.admin.activities.fieldTitle} <span className="text-rose-500">*</span>
          </span>
          <span className="text-[11px] font-normal text-zinc-400">
            {t.admin.activities.charCount.replace("{count}", String(title.length))}
          </span>
        </label>
        <Input
          id="activity-page-title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            clearError("title");
          }}
          placeholder={t.admin.activities.fieldTitlePlaceholder}
          error={errors.title}
          required
        />
      </div>

      {/* Organisasi / Kampus Penyelenggara */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
          <span>
            {t.admin.activities.fieldOrg} <span className="text-rose-500">*</span>
          </span>
          <span className="text-[11px] font-normal text-zinc-400">
            {t.admin.activities.fieldOrgSub}
          </span>
        </label>
        <Input
          id="activity-page-organization"
          value={organization}
          onChange={(e) => {
            setOrganization(e.target.value);
            clearError("organization");
          }}
          placeholder={t.admin.activities.fieldOrgPlaceholder}
          leftIcon={<Building2 className="w-4 h-4 text-zinc-400" />}
          error={errors.organization}
          required
        />

        {/* Quick suggestion chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1 font-mono">
            {t.admin.activities.quickOrgSuggestions}
          </span>
          {ORG_SUGGESTIONS.map((sug) => (
            <Chip
              key={sug}
              size="sm"
              variant="primary"
              selected={organization.toLowerCase() === sug.toLowerCase()}
              onClick={() => setOrganization(sug)}
              label={sug.split(" ")[0]}
            />
          ))}
        </div>
      </div>

      {/* Peran Spesifik / Jabatan */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {t.admin.activities.fieldRole}
        </label>
        <Input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder={t.admin.activities.fieldRolePlaceholder}
        />

        {/* Quick role suggestions */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] uppercase font-bold text-zinc-400 mr-1 font-mono">
            {t.admin.activities.quickRoleSuggestions}
          </span>
          {ROLE_SUGGESTIONS.slice(0, 5).map((sug) => (
            <Chip
              key={sug}
              size="sm"
              variant="primary"
              selected={role.toLowerCase() === sug.toLowerCase()}
              onClick={() => setRole(sug)}
              label={sug}
            />
          ))}
        </div>
      </div>
    </ExpandableCard>
  );
}


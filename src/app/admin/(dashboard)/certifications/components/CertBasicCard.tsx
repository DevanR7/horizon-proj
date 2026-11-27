"use client";

import React from "react";
import {
  Award,
  Building2,
  BookOpen,
  Terminal,
  GraduationCap,
  Layers,
} from "lucide-react";
import { Input, ExpandableCard, Chip } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { CredentialType } from "../types";
import {
  CERT_CATEGORY_SUGGESTIONS,
  CERT_ISSUER_SUGGESTIONS,
} from "./CertificationForm";

interface CertBasicCardProps {
  type: CredentialType;
  setType: (val: CredentialType) => void;
  setDoesNotExpire: (val: boolean) => void;
  setExpiryDate: (val: string) => void;
  name: string;
  setName: (val: string) => void;
  issuer: string;
  setIssuer: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function CertBasicCard({
  type,
  setType,
  setDoesNotExpire,
  setExpiryDate,
  name,
  setName,
  issuer,
  setIssuer,
  category,
  setCategory,
  errors,
  clearError,
}: CertBasicCardProps) {
  const { t } = useLanguage();
  const cT = t.admin.certifications;

  return (
    <ExpandableCard
      title={cT.tabBasic}
      description={cT.tabBasicDesc}
      icon={<Award className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
      badge={
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 font-mono">
          {cT.requiredBadge}
        </span>
      }
      defaultExpanded={true}
    >
      {/* Tipe Kredensial & Pembelajaran */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
          <span>
            {cT.fieldType} <span className="text-rose-500">*</span>
          </span>
          <span className="text-[11px] font-normal text-zinc-400">
            {cT.fieldTypeDesc}
          </span>
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            {
              id: "CERTIFICATION" as const,
              label: cT.typeCertification,
              icon: Award,
              color: "text-[#800020] dark:text-[#ffb2b6]",
              borderActive:
                "border-[#800020] bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6]",
            },
            {
              id: "COURSE" as const,
              label: cT.typeCourse,
              icon: BookOpen,
              color: "text-sky-600 dark:text-sky-400",
              borderActive:
                "border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300",
            },
            {
              id: "BOOTCAMP" as const,
              label: cT.typeBootcamp,
              icon: Terminal,
              color: "text-emerald-600 dark:text-emerald-400",
              borderActive:
                "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
            },
            {
              id: "WORKSHOP" as const,
              label: cT.typeWorkshop,
              icon: GraduationCap,
              color: "text-amber-600 dark:text-amber-400",
              borderActive:
                "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300",
            },
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = type === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setType(item.id);
                  if (item.id !== "CERTIFICATION") {
                    setDoesNotExpire(true);
                    setExpiryDate("");
                  }
                }}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? `${item.borderActive} shadow-xs font-semibold`
                    : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-900/50 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <Icon className={`w-5 h-5 mb-1.5 ${item.color}`} />
                <span className="text-[11px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Nama Sertifikasi */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center justify-between">
          <span>
            {cT.fieldName} <span className="text-rose-500">*</span>
          </span>
          <span className="text-[11px] font-normal text-zinc-400">
            {cT.charCount.replace("{current}", String(name.length))}
          </span>
        </label>
        <Input
          id="cert-form-name"
          placeholder={cT.fieldNamePlaceholder}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearError("name");
          }}
          error={errors.name}
          required
          leftIcon={<Award className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        />
      </div>

      {/* Lembaga Penerbit & Saran */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {cT.fieldIssuer} <span className="text-rose-500">*</span>
        </label>
        <Input
          id="cert-form-issuer"
          placeholder={cT.fieldIssuerPlaceholder}
          value={issuer}
          onChange={(e) => {
            setIssuer(e.target.value);
            clearError("issuer");
          }}
          error={errors.issuer}
          required
          leftIcon={<Building2 className="w-4 h-4 text-sky-500" />}
        />

        {/* Suggestions chips */}
        <div className="flex flex-col gap-1 mt-1">
          <span className="text-[10px] text-zinc-400 font-medium">
            {cT.issuerSuggestions}
          </span>
          <div className="flex flex-wrap gap-1">
            {CERT_ISSUER_SUGGESTIONS.slice(0, 5).map((item) => (
              <Chip
                key={item}
                label={item.split(" ")[0]}
                size="xs"
                variant="primary"
                selected={issuer.toLowerCase() === item.toLowerCase()}
                onClick={() => {
                  setIssuer(item);
                  clearError("issuer");
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Kategori Spesialisasi & Saran */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {cT.fieldCategory}
        </label>
        <Input
          placeholder={cT.fieldCategoryPlaceholder}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          leftIcon={<Layers className="w-4 h-4 text-amber-500" />}
        />

        {/* Category chips */}
        <div className="flex flex-col gap-1 mt-1">
          <span className="text-[10px] text-zinc-400 font-medium">
            {cT.categorySuggestions}
          </span>
          <div className="flex flex-wrap gap-1">
            {CERT_CATEGORY_SUGGESTIONS.slice(0, 6).map((cat) => (
              <Chip
                key={cat}
                label={cat}
                size="xs"
                variant="primary"
                selected={category.toLowerCase() === cat.toLowerCase()}
                onClick={() => setCategory(cat)}
              />
            ))}
          </div>
        </div>
      </div>
    </ExpandableCard>
  );
}


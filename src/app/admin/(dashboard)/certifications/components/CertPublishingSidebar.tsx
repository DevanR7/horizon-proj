"use client";

import React from "react";
import {
  CheckCircle2,
  Star,
  FileText,
  ScanText,
  RefreshCw,
} from "lucide-react";
import { Switch, Dropzone, ExpandableCard } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";
import { CertificationFormData } from "./CertificationForm";

interface CertPublishingSidebarProps {
  mode: "create" | "edit";
  initialCertification?: CertificationFormData | null;
  isFeatured: boolean;
  setIsFeatured: (val: boolean) => void;
  autoReadOnUpload: boolean;
  setAutoReadOnUpload: (val: boolean) => void;
  fileUrl: string;
  setFileUrl: (val: string) => void;
  onFileSelect: (file: File | null) => void;
  isSidebarReading: boolean;
  sidebarProgress: { message?: string };
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  credentialUrl: string;
}

export function CertPublishingSidebar({
  mode,
  initialCertification,
  isFeatured,
  setIsFeatured,
  autoReadOnUpload,
  setAutoReadOnUpload,
  fileUrl,
  setFileUrl,
  onFileSelect,
  isSidebarReading,
  sidebarProgress,
  name,
  issuer,
  issueDate,
  credentialId,
  credentialUrl,
}: CertPublishingSidebarProps) {
  const { t, language } = useLanguage();
  const cT = t.admin.certifications;

  return (
    <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-20">
      {/* Sidebar Card 1: Status & Visibilitas */}
      <ExpandableCard
        title={cT.sidebarStatusTitle}
        description={cT.sidebarStatusDesc}
        icon={<CheckCircle2 className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />}
        defaultExpanded={true}
      >
        {/* Featured Switch */}
        <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
          <Switch
            checked={isFeatured}
            onChange={setIsFeatured}
            label={cT.switchFeaturedLabel}
            description={cT.switchFeaturedDesc}
            color="amber"
            icon={
              <Star
                className={`w-4 h-4 ${
                  isFeatured
                    ? "fill-amber-500 text-amber-500"
                    : "text-zinc-400"
                }`}
              />
            }
          />
        </div>

        {/* Audit info if edit */}
        {mode === "edit" && initialCertification?.createdAt && (
          <div className="pt-2 border-t border-zinc-100 dark:border-white/5 text-[10px] text-zinc-400 flex flex-col gap-1 font-mono">
            <div className="flex justify-between">
              <span>{cT.auditCreated}</span>
              <span className="text-zinc-600 dark:text-zinc-300">
                {new Date(
                  initialCertification.createdAt
                ).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            {initialCertification.updatedAt && (
              <div className="flex justify-between">
                <span>{cT.auditUpdated}</span>
                <span className="text-zinc-600 dark:text-zinc-300">
                  {new Date(
                    initialCertification.updatedAt
                  ).toLocaleDateString(language === "en" ? "en-US" : "id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
          </div>
        )}
      </ExpandableCard>

      {/* Sidebar Card 2: Berkas Dokumen Sertifikat */}
      <ExpandableCard
        title={cT.sidebarDocumentTitle}
        description={cT.sidebarDocumentDesc}
        icon={<FileText className="w-4 h-4 text-amber-500" />}
        defaultExpanded={true}
      >
        {/* Auto-read toggle */}
        <div className="p-2.5 rounded-xl bg-[#800020]/5 border border-[#800020]/20 mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ScanText className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6] shrink-0" />
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              {cT.readerAutoReadToggle}
            </span>
          </div>
          <Switch
            checked={autoReadOnUpload}
            onChange={setAutoReadOnUpload}
            color="primary"
            size="sm"
          />
        </div>

        <Dropzone
          label={cT.dropzoneLabel}
          helperText={cT.dropzoneHelper}
          value={fileUrl}
          onChange={(url) => setFileUrl(url || "")}
          onFileSelect={onFileSelect}
          uploadFolder="certificates"
          accept="application/pdf,image/png,image/jpeg,image/webp"
          maxSizeMB={25}
          variant="dropzone"
        />

        {isSidebarReading && (
          <div className="mt-2.5 p-2.5 rounded-xl bg-[#800020]/10 border border-[#800020]/20 text-xs flex items-center gap-2 text-[#800020] dark:text-[#ffb2b6] animate-pulse">
            <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span className="font-medium">
              {sidebarProgress.message || "Memindai dokumen & membaca kredensial..."}
            </span>
          </div>
        )}
      </ExpandableCard>

      {/* Sidebar Card 3: Quality Checklist */}
      <ExpandableCard
        title={cT.sidebarChecklistTitle}
        description={cT.sidebarChecklistDesc}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
        defaultExpanded={true}
      >
        <ul className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1.5 pl-1">
          <li className="flex items-center gap-1.5">
            <span className={name ? "text-emerald-500 font-bold" : "text-zinc-400"}>
              {name ? "✓" : "○"}
            </span>
            <span>{cT.checkNameFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={issuer ? "text-emerald-500 font-bold" : "text-zinc-400"}>
              {issuer ? "✓" : "○"}
            </span>
            <span>{cT.checkIssuerFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span className={issueDate ? "text-emerald-500 font-bold" : "text-zinc-400"}>
              {issueDate ? "✓" : "○"}
            </span>
            <span>{cT.checkIssueDateFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={
                credentialId || credentialUrl
                  ? "text-emerald-500 font-bold"
                  : "text-zinc-400"
              }
            >
              {credentialId || credentialUrl ? "✓" : "○"}
            </span>
            <span>{cT.checkVerificationFilled}</span>
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className={fileUrl ? "text-emerald-500 font-bold" : "text-zinc-400"}
            >
              {fileUrl ? "✓" : "○"}
            </span>
            <span>{cT.checkDocumentFilled}</span>
          </li>
        </ul>
      </ExpandableCard>
    </div>
  );
}


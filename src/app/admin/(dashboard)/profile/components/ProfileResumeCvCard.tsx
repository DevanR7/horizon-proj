"use client";

import React from "react";
import Link from "next/link";
import {
  FileText,
  FileDown,
  Edit3,
  Eye,
  Download,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui";
import { useLanguage } from "@/context/LanguageContext";

interface ProfileResumeCvCardProps {
  cvUrl: string | null | undefined;
}

export function ProfileResumeCvCard({ cvUrl }: ProfileResumeCvCardProps) {
  const { t } = useLanguage();
  const pDict = t.admin.profile;

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] overflow-hidden shadow-xs font-sans">
      <div className="p-4 sm:p-4.5 border-b border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121216]/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 border border-[#800020]/20 dark:border-[#ffb2b6]/20 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-xs sm:text-sm font-bold font-geist text-zinc-900 dark:text-white truncate">
              {pDict.cardCvTitle}
            </h3>
            <p className="text-[11px] text-zinc-500 dark:text-[#a1a1aa] truncate">
              {pDict.cardCvDesc}
            </p>
          </div>
        </div>

        <Link href="/admin/profile/edit?tab=CONTACT_CV" className="shrink-0">
          <Button
            variant="outline"
            size="xs"
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            title={pDict.btnEditCv}
          >
            {pDict.btnEditCv}
          </Button>
        </Link>
      </div>

      <div className="p-5 flex flex-col gap-4">
        {cvUrl ? (
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 flex items-center justify-center text-[#800020] dark:text-[#ffb2b6] shrink-0">
                <FileDown className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                  {cvUrl.split("/").pop() || "Curriculum_Vitae.pdf"}
                </p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {pDict.cvActiveReady}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/60 dark:border-[#27272a]/60">
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <Button variant="outline" size="xs" className="w-full whitespace-nowrap" leftIcon={<Eye className="w-3.5 h-3.5" />}>
                  {pDict.btnViewPdf}
                </Button>
              </a>
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="flex-1"
              >
                <Button variant="secondary" size="xs" className="w-full whitespace-nowrap" leftIcon={<Download className="w-3.5 h-3.5" />}>
                  {pDict.btnDownload}
                </Button>
              </a>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-dashed border-zinc-200 dark:border-zinc-800 text-center flex flex-col items-center gap-2.5">
            <FileText className="w-8 h-8 text-zinc-400" />
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa]">
              {pDict.noCvUploaded}
            </p>
            <Link href="/admin/profile/edit?tab=CONTACT_CV">
              <Button variant="outline" size="xs">
                {pDict.btnUploadCvNow}
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

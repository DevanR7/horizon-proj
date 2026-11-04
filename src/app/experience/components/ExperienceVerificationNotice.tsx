"use client";

import React from "react";
import { ShieldCheck, ArrowUpRight } from "lucide-react";
import { useLanguage, T } from "@/context/LanguageContext";
import type { ProfileDTO } from "../types";

export interface ExperienceVerificationNoticeProps {
  profile: ProfileDTO | null;
}

export function ExperienceVerificationNotice({
  profile,
}: ExperienceVerificationNoticeProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  return (
    <div className="bg-mono-surface/85 p-5 sm:p-6 lg:p-7 rounded-xl border border-mono-border-subtle flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-xs">
      {/* Left Icon + Explanation */}
      <div className="flex items-start sm:items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-mono-surface-muted border border-mono-border-subtle flex items-center justify-center text-mono-accent shrink-0 mt-0.5 sm:mt-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="font-geist text-sm font-semibold text-mono-text-primary">
            {isId ? "Integritas & Keabsahan Data" : "Data Authenticity & Verification"}
          </div>
          <p className="text-xs text-mono-text-muted font-light leading-relaxed max-w-2xl">
            {isId
              ? "Seluruh riwayat kerja profesional, proyek aplikasi produksi, dan riwayat akademik disinkronkan secara langsung dari basis data."
              : "All professional work history, production projects, and academic background are synchronized directly from the database."}
          </p>
        </div>
      </div>

      {/* Right: Status */}
      <div className="flex flex-wrap items-center gap-3 shrink-0 self-start md:self-center">
        <span className="inline-flex items-center gap-1.5 font-sans text-xs text-mono-text-muted font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>{isId ? "Terverifikasi" : "Verified"}</span>
        </span>
      </div>
    </div>
  );
}

export default ExperienceVerificationNotice;

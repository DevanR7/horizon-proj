"use client";

import React from "react";
import { Award, CheckCircle2, ShieldCheck, FileText, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { CertificationItem } from "../types";

interface CertificationStatsCardsProps {
  certifications: CertificationItem[];
}

export function CertificationStatsCards({
  certifications,
}: CertificationStatsCardsProps) {
  const { t } = useLanguage();
  const cT = t.admin.certifications;

  const total = certifications.length;

  const verifiedCount = certifications.filter(
    (c) => Boolean(c.credentialId) || Boolean(c.credentialUrl)
  ).length;

  const lifetimeCount = certifications.filter((c) => c.doesNotExpire).length;

  const fileCount = certifications.filter((c) => Boolean(c.fileUrl)).length;

  const featuredCount = certifications.filter((c) => c.isFeatured).length;

  const stats = [
    {
      label: cT.totalCerts,
      value: total,
      subtext: `${featuredCount} ${cT.featuredSub}`,
      icon: Award,
      color: "text-[#800020] dark:text-[#ffb2b6]",
      bg: "bg-rose-50 dark:bg-[#2a0e14] border-rose-200 dark:border-[#521320]",
    },
    {
      label: cT.verifiedCredentials,
      value: verifiedCount,
      subtext: cT.verifiedSub,
      icon: ShieldCheck,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-[#072418] border-emerald-200 dark:border-[#0e4830]",
    },
    {
      label: cT.lifetimeValidity,
      value: lifetimeCount,
      subtext: cT.lifetimeSub,
      icon: CheckCircle2,
      color: "text-sky-600 dark:text-sky-400",
      bg: "bg-sky-50 dark:bg-[#082236] border-sky-200 dark:border-[#103d5e]",
    },
    {
      label: cT.filesUploaded,
      value: fileCount,
      subtext: cT.filesSub,
      icon: FileText,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-50 dark:bg-[#201032] border-purple-200 dark:border-[#421d69]",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((s, idx) => {
        const Icon = s.icon;
        return (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col justify-between transition-all hover:border-zinc-300 dark:hover:border-zinc-700"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 tracking-wide uppercase">
                {s.label}
              </span>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center border ${s.bg}`}
              >
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
            </div>

            <div>
              <div className="text-2xl font-bold font-geist text-zinc-900 dark:text-white">
                {s.value}
              </div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5 truncate">
                {s.subtext}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

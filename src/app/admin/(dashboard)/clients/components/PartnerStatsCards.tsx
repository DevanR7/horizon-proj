"use client";

import React from "react";
import { Building2, Handshake, Users, CheckCircle2 } from "lucide-react";
import { PartnerItem } from "../types";

interface PartnerStatsCardsProps {
  partners: PartnerItem[];
}

export function PartnerStatsCards({ partners }: PartnerStatsCardsProps) {
  const totalCount = partners.length;
  const clientCount = partners.filter((p) => p.type === "CLIENT").length;
  const partnerOrgCount = partners.filter(
    (p) => p.type === "PARTNER" || p.type === "ORG" || p.type === "COLLABORATION"
  ).length;
  const featuredCount = partners.filter((p) => p.isFeatured).length;

  const stats = [
    {
      label: "Total Klien & Partner",
      value: totalCount,
      subtext: "Entitas terdaftar",
      icon: Building2,
      color: "text-[#800020] dark:text-[#ffb2b6]",
      bg: "bg-rose-50 dark:bg-[#2a0e14] border-rose-200 dark:border-[#521320]",
    },
    {
      label: "Klien Komersial",
      value: clientCount,
      subtext: "Kontrak berbayar & bisnis",
      icon: Handshake,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-[#072418] border-emerald-200 dark:border-[#0e4830]",
    },
    {
      label: "Mitra & Institusi",
      value: partnerOrgCount,
      subtext: "Kampus & vendor strategis",
      icon: Users,
      color: "text-sky-600 dark:text-sky-400",
      bg: "bg-sky-50 dark:bg-[#082236] border-sky-200 dark:border-[#103d5e]",
    },
    {
      label: "Showcase Publik",
      value: featuredCount,
      subtext: "Tampil di web publik",
      icon: CheckCircle2,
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
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-[#27272a] shadow-xs flex flex-col justify-between transition-all hover:border-zinc-300 dark:hover:border-zinc-700"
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

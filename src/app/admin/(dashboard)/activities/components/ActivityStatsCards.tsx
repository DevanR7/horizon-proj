"use client";

import React from "react";
import { Users2, Calendar, BookOpen, FileCheck, Sparkles, HeartHandshake } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ActivityItem } from "../types";

interface ActivityStatsCardsProps {
  activities: ActivityItem[];
}

export function ActivityStatsCards({ activities }: ActivityStatsCardsProps) {
  const { t } = useLanguage();
  const total = activities.length;

  const orgCount = activities.filter(
    (a) => a.type === "ORGANIZATION"
  ).length;

  const eventCount = activities.filter(
    (a) => a.type === "CAMPUS_EVENT"
  ).length;

  const academicCount = activities.filter(
    (a) => a.type === "ACADEMIC" || a.type === "COMPETITION"
  ).length;

  const fileCount = activities.filter((a) => Boolean(a.attachmentUrl)).length;

  const activeCount = activities.filter((a) => a.isCurrent).length;

  const stats = [
    {
      label: t.admin.activities.totalActivities,
      value: total,
      subtext: t.admin.activities.totalActivitiesSub.replace("{count}", String(activeCount)),
      icon: Users2,
      color: "text-[#800020] dark:text-[#ffb2b6]",
      bg: "bg-rose-50 dark:bg-[#2a0e14] border-rose-200 dark:border-[#521320]",
    },
    {
      label: t.admin.activities.studentOrganizations,
      value: orgCount,
      subtext: t.admin.activities.studentOrganizationsSub,
      icon: Users2,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-[#271d0e] border-amber-200 dark:border-[#543b17]",
    },
    {
      label: t.admin.activities.campusEvents,
      value: eventCount,
      subtext: t.admin.activities.campusEventsSub,
      icon: Calendar,
      color: "text-sky-600 dark:text-sky-400",
      bg: "bg-sky-50 dark:bg-[#082236] border-sky-200 dark:border-[#103d5e]",
    },
    {
      label: t.admin.activities.attachedFiles,
      value: fileCount,
      subtext: t.admin.activities.attachedFilesSub,
      icon: FileCheck,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-[#072418] border-emerald-200 dark:border-[#0e4830]",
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

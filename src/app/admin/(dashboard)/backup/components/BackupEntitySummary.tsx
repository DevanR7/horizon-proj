"use client";

import React from "react";
import {
  FolderKanban,
  BriefcaseBusiness,
  Award,
  GraduationCap,
  Zap,
  BarChart2,
  Handshake,
  Workflow,
  HelpCircle,
  Compass,
  FileText,
  Mail,
  UserCheck,
  Layers,
} from "lucide-react";
import { EntityCounts } from "../types";

interface BackupEntitySummaryProps {
  counts: EntityCounts;
}

export function BackupEntitySummary({ counts }: BackupEntitySummaryProps) {
  const entityList = [
    { key: "projects", label: "Proyek Portofolio", count: counts.projects, icon: FolderKanban, color: "text-[#800020] dark:text-[#ffb2b6] bg-rose-50 dark:bg-[#6b081e]/30 border-rose-200 dark:border-[#800020]/40" },
    { key: "experiences", label: "Pengalaman Kerja", count: counts.experiences, icon: BriefcaseBusiness, color: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20" },
    { key: "certifications", label: "Sertifikasi & Lisensi", count: counts.certifications, icon: Award, color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20" },
    { key: "skills", label: "Teknologi & Keahlian", count: counts.skills, icon: Zap, color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
    { key: "metrics", label: "Metrik Pencapaian", count: counts.metrics, icon: BarChart2, color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20" },
    { key: "activities", label: "Organisasi & Aktivitas", count: counts.activities, icon: GraduationCap, color: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20" },
    { key: "partners", label: "Klien & Kolaborator", count: counts.partners, icon: Handshake, color: "text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/20" },
    { key: "pillars", label: "Pilar & Metodologi", count: counts.pillars + counts.processSteps, icon: Workflow, color: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20" },
    { key: "faqs", label: "FAQ & Tanya Jawab", count: counts.faqs, icon: HelpCircle, color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20" },
    { key: "exploreCards", label: "Kartu Eksplorasi Bento", count: counts.exploreCards, icon: Compass, color: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20" },
    { key: "resumes", label: "Versi CV & Resume", count: counts.resumes, icon: FileText, color: "text-zinc-600 dark:text-zinc-400 bg-zinc-500/10 border-zinc-500/20" },
    { key: "messages", label: "Pesan Kontak Masuk", count: counts.messages, icon: Mail, color: "text-pink-600 dark:text-pink-400 bg-pink-500/10 border-pink-500/20" },
  ];

  const totalRecords = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-3 font-sans">
      <div className="flex items-center justify-between">
        <h3 className="text-xs sm:text-sm font-bold font-geist text-zinc-900 dark:text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
          Matriks Rekor Basis Data Aktif
        </h3>
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Total: <strong className="text-zinc-900 dark:text-white">{totalRecords}</strong> rekor
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">
        {entityList.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              className="p-3.5 rounded-xl bg-white dark:bg-[#151518] border border-zinc-200/80 dark:border-[#27272a] shadow-xs flex flex-col justify-between gap-2.5 group hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${item.color}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-base font-bold font-mono text-zinc-900 dark:text-white">
                  {item.count}
                </span>
              </div>
              <span className="text-[11px] font-geist text-zinc-600 dark:text-zinc-400 truncate">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

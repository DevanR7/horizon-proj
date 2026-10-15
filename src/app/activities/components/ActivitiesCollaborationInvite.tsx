"use client";

import React from "react";
import Link from "next/link";
import { Clock, ShieldCheck } from "lucide-react";

export interface ActivitiesCollaborationInviteProps {
  isId: boolean;
}

export function ActivitiesCollaborationInvite({
  isId,
}: ActivitiesCollaborationInviteProps) {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 bg-stone-100/60 dark:bg-[#100e0c]/80 border-t border-stone-200/80 dark:border-[#2E2A27]">
      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 p-8 sm:p-12 bg-white dark:bg-[#181615] rounded-3xl border border-stone-200/80 dark:border-[#2E2A27] shadow-xl">
        <div className="flex flex-col gap-3 lg:max-w-xl">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
              {isId ? "KOLABORASI & INISIATIF" : "COLLABORATION & APPOINTMENTS"}
            </span>
            <span className="text-stone-400 font-mono">/</span>
            <span className="font-mono text-xs uppercase tracking-widest text-stone-400">
              {isId ? "TERHUBUNG LANGSUNG" : "DIRECT CONNECT"}
            </span>
          </div>
          <h2 className="font-geist text-2xl sm:text-3xl font-bold text-[#1e1b19] dark:text-white">
            {isId
              ? "Tertarik Mengajak Berkolaborasi atau Mengisi Kegiatan?"
              : "Interested in Inviting or Collaborating on an Initiative?"}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light">
            {isId
              ? "Kami terbuka terhadap peluang kepengurusan proyek kolaboratif, mentoring teknologi, pembicara seminar, atau kemitraan antarorganisasi kemahasiswaan dan industri."
              : "We welcome opportunities for collaborative project leadership, tech mentoring, event speaking, and partnerships across campus organizations and industry."}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-stone-500 font-mono text-xs">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C29B72]" />
              {isId ? "Respons: < 48 Jam Kerja" : "Response Time: < 48 Hours"}
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C29B72]" />
              {isId ? "Terverifikasi Resmi" : "Officially Verified"}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-center gap-3 w-full lg:w-auto shrink-0">
          <Link
            href="/experience"
            className="w-full sm:w-auto px-6 py-3 bg-[#C29B72]/15 hover:bg-[#C29B72]/25 dark:bg-[#C29B72]/20 dark:hover:bg-[#C29B72]/30 text-[#8f663c] dark:text-[#e9bf93] border border-[#C29B72]/30 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all text-center"
          >
            {isId ? "Lihat Riwayat Kerja →" : "View Work Experience →"}
          </Link>
        </div>
      </div>
    </section>
  );
}

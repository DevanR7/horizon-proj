"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Handshake } from "lucide-react";

export interface ActivitiesCollaborationInviteProps {
  isId: boolean;
}

export function ActivitiesCollaborationInvite({
  isId,
}: ActivitiesCollaborationInviteProps) {
  return (
    <section className="w-full pt-4 sm:pt-8 border-t border-mono-border-subtle">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8 p-6 sm:p-10 bg-mono-surface rounded-2xl border border-mono-border-subtle shadow-xs">
        <div className="flex flex-col gap-2.5 lg:max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="font-geist font-semibold text-xs uppercase tracking-widest text-mono-text-muted">
              {isId ? "KOLABORASI & INISIATIF" : "COLLABORATION & INITIATIVES"}
            </span>
            <span className="text-mono-border-subtle">/</span>
            <span className="font-geist font-semibold text-xs uppercase tracking-widest text-mono-text-secondary">
              {isId ? "TERHUBUNG LANGSUNG" : "DIRECT CONNECT"}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold font-sans tracking-tight text-mono-text-primary">
            {isId
              ? "Tertarik Mengajak Berkolaborasi atau Mengisi Kegiatan?"
              : "Interested in Inviting or Collaborating on an Initiative?"}
          </h2>

          <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans">
            {isId
              ? "Terbuka terhadap peluang kepengurusan proyek kolaboratif, mentoring teknologi, pembicara seminar, atau kemitraan antarorganisasi kemahasiswaan dan industri."
              : "Open for collaborative project leadership, tech mentoring, event speaking, and partnerships across campus organizations and industry."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
          <Link
            href="/experience"
            className="w-full sm:w-auto px-5 py-2.5 bg-mono-surface-muted hover:bg-mono-border-subtle text-mono-text-primary border border-mono-border-subtle text-xs font-geist font-semibold uppercase tracking-wider rounded-xl transition-all text-center flex items-center justify-center gap-2"
          >
            <span>{isId ? "Riwayat Pengalaman" : "Work Experience"}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-mono-text-muted" />
          </Link>
          <Link
            href="/contact"
            className="w-full sm:w-auto px-5 py-2.5 bg-mono-text-primary text-mono-canvas hover:opacity-90 text-xs font-geist font-semibold uppercase tracking-wider rounded-xl transition-opacity text-center flex items-center justify-center gap-2 shadow-xs"
          >
            <Handshake className="w-4 h-4" />
            <span>{isId ? "Hubungi Saya" : "Get In Touch"}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

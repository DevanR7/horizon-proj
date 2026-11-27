"use client";

import React from "react";
import Image from "next/image";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage } from "@/context/LanguageContext";
import { Globe, ExternalLink, ArrowRight } from "lucide-react";
import Link from "next/link";

export interface ClientPartnerItem {
  id: number;
  name: string;
  type: string;
  industry?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  description?: string | null;
  projectScope?: string | null;
  order: number;
  isFeatured: boolean;
}

export interface AboutClientsSectionProps {
  partners?: ClientPartnerItem[];
}

export function AboutClientsSection({ partners = [] }: AboutClientsSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const activePartners = partners.filter((p) => p.isFeatured);

  if (activePartners.length === 0) return null;

  return (
    <section className="w-full my-12 sm:my-20">
      <ScrollReveal direction="up" distance={16} delay={0}>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <div className="mb-2">
              <span className="font-geist font-semibold text-[11px] sm:text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                {isId ? "Rekam Jejak & Klien Nyata" : "Production Engagements & Clients"}
              </span>
            </div>
            <h2 className="font-geist text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-2.5">
              {isId ? "Klien, Mitra & Kolaborasi Terpercaya" : "Trusted Clients & Industry Collaborations"}
            </h2>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-light max-w-2xl leading-relaxed">
              {isId
                ? "Daftar perusahaan komersial, studio kreatif, dan institusi yang telah berkolaborasi dalam perancangan sistem web, otomasi operasional, dan identitas digital."
                : "Real-world commercial brands, creative studios, and institutions collaborated with for web architectures, workflow automation, and digital traction."}
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-sans font-medium transition-all group shrink-0"
          >
            <span>{isId ? "Mulai Kolaborasi Baru" : "Inquire Partnership"}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </ScrollReveal>

      {/* Client Logos / Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {activePartners.map((partner, idx) => (
          <ScrollReveal key={partner.id} direction="up" distance={14} delay={idx * 60}>
            <div className="p-5 sm:p-6 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/50 hover:-translate-y-1 transition-all duration-300 motion-reduce:hover:transform-none motion-reduce:transition-none flex flex-col justify-between h-full group">
              <div>
                {/* Logo & Category */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-center p-2 overflow-hidden shrink-0 group-hover:border-sky-500/40 transition-colors">
                    {partner.logoUrl ? (
                      <Image
                        src={partner.logoUrl}
                        alt={partner.name}
                        width={48}
                        height={48}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="font-bold text-sm text-sky-600 dark:text-sky-400">
                        {partner.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] font-geist font-medium px-2 py-0.5 rounded-full bg-slate-100/90 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800">
                    {partner.type === "CLIENT"
                      ? isId ? "Klien" : "Client"
                      : partner.type === "PARTNER"
                      ? isId ? "Mitra" : "Partner"
                      : partner.type === "ORG"
                      ? isId ? "Institusi" : "Institution"
                      : isId ? "Kolaborasi" : "Collab"}
                  </span>
                </div>

                {/* Company Name */}
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-1 mb-1">
                  {partner.name}
                </h3>

                {/* Industry */}
                {partner.industry && (
                  <p className="text-xs font-geist font-medium text-sky-600 dark:text-sky-400 mb-3">
                    {partner.industry}
                  </p>
                )}

                {/* Project Scope */}
                {partner.projectScope && (
                  <div className="pt-3 border-t border-stone-100 dark:border-[#252220] mb-3">
                    <span className="block text-[10px] font-geist font-semibold uppercase tracking-wider text-stone-400 mb-1">
                      {isId ? "Lingkup Rekayasa" : "Engagement Scope"}
                    </span>
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed font-light line-clamp-2">
                      {partner.projectScope}
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Website Link */}
              {partner.websiteUrl ? (
                <a
                  href={partner.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-200 transition-colors pt-2 font-medium"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span className="truncate max-w-[160px]">
                    {partner.websiteUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </span>
                  <ExternalLink className="w-3 h-3 ml-auto opacity-70" />
                </a>
              ) : (
                <div className="pt-2 text-[10px] font-geist font-medium text-stone-400">
                  {isId ? "Proyek Terverifikasi" : "Verified Engagement"}
                </div>
              )}
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}

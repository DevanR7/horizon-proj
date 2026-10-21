"use client";

import React from "react";
import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage, T } from "@/context/LanguageContext";
import { ArrowRight, Sparkles, MessageSquare, Briefcase } from "lucide-react";
import { DEFAULT_ETHOS } from "./constants";

export interface AboutCollaborationCtaProps {
  ethosQuote?: string | null;
  ethosQuoteId?: string | null;
  email?: string | null;
  name?: string | null;
}

export function AboutCollaborationCta({
  ethosQuote,
  ethosQuoteId,
  email,
  name,
}: AboutCollaborationCtaProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const activeQuote =
    (isId && ethosQuoteId) ||
    ethosQuote ||
    (isId ? DEFAULT_ETHOS.quoteId : DEFAULT_ETHOS.quoteEn);

  const authorName = name || DEFAULT_ETHOS.author;

  return (
    <section className="w-full my-16 sm:my-24">
      <ScrollReveal direction="up" distance={20} delay={0}>
        <div className="relative overflow-hidden rounded-[28px] p-8 sm:p-12 lg:p-14 bg-gradient-to-b from-stone-50/90 to-stone-100/70 dark:from-[#1C1917]/90 dark:to-[#141211]/90 border border-stone-200/90 dark:border-[#2E2A27] shadow-sm">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-[#C29B72]/15 dark:bg-[#C29B72]/10 rounded-full blur-3xl pointer-events-none -z-10" />

          {/* Architectural Ethos Quote */}
          {activeQuote && (
            <div className="max-w-3xl mb-10 pb-8 border-b border-stone-200/80 dark:border-[#2E2A27]">
              <div className="inline-flex items-center gap-2 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#8f663c] dark:text-[#e9bf93]" />
                <span className="font-mono text-xs text-[#8f663c] dark:text-[#e9bf93] uppercase tracking-[0.2em] font-medium">
                  {isId ? DEFAULT_ETHOS.tagId : DEFAULT_ETHOS.tagEn}
                </span>
              </div>
              <blockquote className="font-serif italic text-lg sm:text-xl md:text-2xl text-[#1e1b19] dark:text-[#F5F2EB] leading-relaxed mb-3">
                &ldquo;{activeQuote}&rdquo;
              </blockquote>
              <cite className="not-italic text-xs font-mono text-stone-500 dark:text-stone-400 block">
                — {authorName}
              </cite>
            </div>
          )}

          {/* Bottom Collaboration Call to Action */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl">
              <h3 className="font-geist text-2xl sm:text-3xl font-bold tracking-tight text-[#1e1b19] dark:text-[#F5F2EB] mb-2.5">
                {isId ? "Siap Membangun Sistem yang Terukur?" : "Ready to Engineer High-Impact Systems?"}
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 font-light leading-relaxed">
                {isId
                  ? "Tersedia untuk konsultasi arsitektur sistem, perancangan aplikasi web full-stack, serta strategi pemasaran berbasis pertumbuhan."
                  : "Available for systems architecture consulting, full-stack application development, and data-backed growth advisory."}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#8f663c] hover:bg-[#785430] dark:bg-[#C29B72] dark:hover:bg-[#b0885f] text-white dark:text-stone-900 text-xs font-sans font-medium shadow-sm transition-all duration-200 group"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{isId ? "Mulai Konsultasi" : "Start Conversation"}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white dark:bg-[#1C1917] hover:bg-stone-50 dark:hover:bg-[#252220] border border-stone-200/90 dark:border-[#2E2A27] text-stone-700 dark:text-stone-200 text-xs font-sans font-medium transition-all duration-200"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>{isId ? "Lihat Portofolio" : "Explore Portfolio"}</span>
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default AboutCollaborationCta;

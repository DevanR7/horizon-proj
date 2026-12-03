"use client";

import React from "react";
import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowRight, Quote, MessageSquare, Briefcase } from "lucide-react";
import { DEFAULT_ETHOS } from "./constants";
import { RichTextContent } from "@/components/ui/RichTextContent";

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
        <div className="relative overflow-hidden rounded-[28px] p-8 sm:p-12 lg:p-14 bg-gradient-to-b from-slate-50/90 to-slate-100/70 dark:from-slate-900/90 dark:to-slate-950/90 border border-slate-200/90 dark:border-slate-800 shadow-sm">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-sky-500/15 dark:bg-sky-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

          {/* Architectural Ethos Quote */}
          {activeQuote && (
            <div className="max-w-3xl mb-10 pb-8 border-b border-slate-200/80 dark:border-slate-800">
              <div className="inline-flex items-center gap-2 mb-3">
                <Quote className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span className="font-geist text-xs text-sky-600 dark:text-sky-400 uppercase tracking-wider font-semibold">
                  {isId ? DEFAULT_ETHOS.tagId : DEFAULT_ETHOS.tagEn}
                </span>
              </div>
              <RichTextContent
                as="blockquote"
                content={activeQuote}
                parseMarkdownAccents={true}
                hyphenatePlain={true}
                lang={isId ? "id" : "en"}
                className="font-serif italic text-lg sm:text-xl md:text-2xl text-slate-900 dark:text-slate-100 leading-relaxed mb-3"
              />
              <cite className="not-italic text-xs font-geist font-medium text-stone-500 dark:text-stone-400 block">
                {authorName}
              </cite>
            </div>
          )}

          {/* Bottom Collaboration Call to Action */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl">
              <h3 className="font-geist text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mb-2.5">
                {isId ? "Tertarik Berkolaborasi atau Merekrut?" : "Open for Engineering Roles & Collaboration"}
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300 font-light leading-relaxed">
                {isId
                  ? "Terbuka untuk posisi Full-Stack Developer, Systems Analyst, dan pengembangan sistem ERP maupun aplikasi web bisnis dengan eksekusi yang rapi dan terukur."
                  : "Available for Full-Stack Developer and Systems Analyst roles, ERP architecture, and custom business web application development."}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-sans font-medium shadow-sm transition-all duration-200 group"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{isId ? "Hubungi Langsung" : "Get in Touch"}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-sans font-medium transition-all duration-200"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>{isId ? "Lihat Karya Pilihan" : "View Selected Works"}</span>
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default AboutCollaborationCta;

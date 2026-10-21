"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Trans, useLanguage } from "@/context/LanguageContext";

export function ProcessBottomCta({ isId }: { isId: boolean }) {
  const { t } = useLanguage();

  return (
    <ScrollReveal direction="up" distance={16} delay={120}>
      <div className="mt-14 sm:mt-20 pt-8 border-t border-stone-200/70 dark:border-[#2E2A27] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div>
          <h3 className="text-sm font-semibold text-[#1e1b19] dark:text-[#F5F2EB]">
            {isId ? "Penerapan pada Proyek Nyata" : "Works in Action"}
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-light mt-0.5">
            {isId
              ? "Implementasi sistem dan aplikasi web yang dibangun dengan alur kerja ini."
              : "Web systems and applications built with this execution framework."}
          </p>
        </div>

        <Link
          href="/projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-[#1C1917] dark:hover:bg-[#252220] border border-stone-200/80 dark:border-[#2E2A27] text-stone-800 dark:text-stone-200 text-xs font-medium transition-all group shrink-0"
        >
          <span>
            <Trans>{t.processPage.viewStudies}</Trans>
          </span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </ScrollReveal>
  );
}

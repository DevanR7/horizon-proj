"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Trans, useLanguage } from "@/context/LanguageContext";

export function ProcessBottomCta({ isId }: { isId: boolean }) {
  const { t } = useLanguage();

  return (
    <ScrollReveal direction="up" distance={16} delay={180}>
      <div className="mt-14 sm:mt-20 text-center">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] text-xs sm:text-sm font-semibold shadow-lg shadow-[#C29B72]/25 hover:shadow-[#C29B72]/40 hover:-translate-y-0.5 transition-all group cursor-pointer"
        >
          <span>
            <Trans>{t.processPage.viewStudies}</Trans>
          </span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
        <div className="mt-3 text-xs text-stone-500 dark:text-stone-400 font-geist">
          {isId
            ? "Telusuri implementasi sistem nyata & portofolio karya arsitektur pilihan."
            : "Explore production implementations and curated design engineering works."}
        </div>
      </div>
    </ScrollReveal>
  );
}

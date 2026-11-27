"use client";

import React from "react";
import { RichTextContent } from "@/components/ui";
import { GsapReveal } from "@/components/ui/GsapReveal";
import type { ContactPolicyItem } from "../types";

interface ContactCollaborationStepsProps {
  faqItems: ContactPolicyItem[];
  isId: boolean;
}

export function ContactCollaborationSteps({
  faqItems,
  isId,
}: ContactCollaborationStepsProps) {
  return (
    <GsapReveal delay={0.05} yOffset={14} duration={0.55}>
      <section className="flex flex-col gap-4 w-full">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg sm:text-xl font-bold font-geist tracking-tight text-slate-900 dark:text-white">
            {isId ? "Prinsip & Etika Kerja Sama" : "Engagement Principles"}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
            {isId
              ? "Standar komunikasi, kerahasiaan data, dan alur diskusi teknis."
              : "Standards for communication turnaround, confidentiality, and discovery."}
          </p>
        </div>

        {/* Architectural Numbered Index (Zero Stacked Item Cards) */}
        <ol className="border-y border-slate-900/12 dark:border-white/12 divide-y divide-slate-900/10 dark:divide-white/10">
          {faqItems.map((item) => (
            <li key={item.step} className="py-4 sm:py-5 flex items-baseline gap-4">
              <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 tabular-nums shrink-0 w-6">
                {item.step}
              </span>
              <div className="flex flex-col gap-1 min-w-0">
                <h4 className="text-sm sm:text-base font-semibold font-geist text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <RichTextContent
                  content={item.desc}
                  defaultAlign="left"
                  hyphenatePlain={false}
                  className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-sans"
                />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </GsapReveal>
  );
}

export default ContactCollaborationSteps;

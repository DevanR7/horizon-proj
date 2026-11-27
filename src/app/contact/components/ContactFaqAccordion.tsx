"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { RichTextContent } from "@/components/ui";
import { GsapReveal } from "@/components/ui/GsapReveal";
import type { ContactAccordionFaqItem } from "../constants";

interface ContactFaqAccordionProps {
  items: ContactAccordionFaqItem[];
  isId: boolean;
}

export function ContactFaqAccordion({ items, isId }: ContactFaqAccordionProps) {
  const prefersReduced = useReducedMotion();
  const [openIds, setOpenIds] = useState<Set<string>>(
    new Set([items[0]?.id || "roles"])
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const renderFormattedAnswer = (text: string) => {
    if (/<[a-z][\s\S]*>/i.test(text)) {
      return (
        <RichTextContent
          content={text}
          defaultAlign="left"
          className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans"
        />
      );
    }

    const paragraphs = text.split("\n\n").filter(Boolean);
    if (paragraphs.length > 1) {
      return (
        <div className="flex flex-col gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      );
    }
    return (
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
        {text}
      </p>
    );
  };

  return (
    <GsapReveal delay={0.1} yOffset={14} duration={0.55}>
      <section id="faq" className="flex flex-col gap-4 w-full scroll-mt-24">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg sm:text-xl font-bold font-geist tracking-tight text-slate-900 dark:text-white">
            {isId ? "Pertanyaan yang Sering Diajukan" : "Frequently Asked Questions"}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
            {isId
              ? "Detail seputar sistem kerja, ruang lingkup teknis, dan proses onboarding."
              : "Details on working mode, technical scope, and initial onboarding."}
          </p>
        </div>

        {/* Hairline Editorial Accordion (Zero Card-per-Row Clutter) */}
        <div className="border-y border-slate-900/12 dark:border-white/12 divide-y divide-slate-900/10 dark:divide-white/10">
          {items.map((item) => {
            const isOpen = openIds.has(item.id);
            return (
              <div key={item.id} className="overflow-hidden">
                <button
                  type="button"
                  id={`faq-trigger-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="w-full py-4 sm:py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer group min-h-[52px] focus-visible:outline-none focus-visible:text-sky-700 dark:focus-visible:text-sky-300"
                >
                  <span className="text-sm sm:text-base font-semibold font-geist text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                    {item.question}
                  </span>
                  <span
                    className={`w-7 h-7 flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-transform duration-300 ${
                      isOpen ? "rotate-45 text-sky-700 dark:text-sky-400" : ""
                    }`}
                    aria-hidden="true"
                  >
                    <Plus className="w-4 h-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      id={`faq-panel-${item.id}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${item.id}`}
                      initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                      animate={{
                        height: "auto",
                        opacity: 1,
                        transition: prefersReduced
                          ? { duration: 0 }
                          : {
                              height: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
                              opacity: { duration: 0.18, delay: 0.04 },
                            },
                      }}
                      exit={
                        prefersReduced
                          ? undefined
                          : {
                              height: 0,
                              opacity: 0,
                              transition: {
                                height: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
                                opacity: { duration: 0.12 },
                              },
                            }
                      }
                      className="overflow-hidden"
                    >
                      <div className="pb-5 pr-8">{renderFormattedAnswer(item.answer)}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </GsapReveal>
  );
}

export default ContactFaqAccordion;

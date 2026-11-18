"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { ContactAccordionFaqItem } from "../constants";

interface ContactFaqAccordionProps {
  items: ContactAccordionFaqItem[];
  isId: boolean;
}

export function ContactFaqAccordion({ items, isId }: ContactFaqAccordionProps) {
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
    const paragraphs = text.split("\n\n").filter(Boolean);
    if (paragraphs.length > 1) {
      return (
        <div className="flex flex-col gap-2.5 text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      );
    }
    return (
      <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans">
        {text}
      </p>
    );
  };

  return (
    <div
      id="faq"
      className="mt-12 sm:mt-16 pt-8 sm:pt-12 border-t border-mono-border-subtle flex flex-col gap-6 sm:gap-8 w-full scroll-mt-24"
    >
      <div className="flex flex-col gap-1.5">
        <span className="font-sans text-xs text-mono-text-muted font-medium">
          {isId ? "Pertanyaan Umum" : "Frequently Asked Questions"}
        </span>
        <h2 className="text-xl sm:text-2xl font-bold font-sans tracking-tight text-mono-text-primary">
          {isId
            ? "Tanya Jawab Seputar Kerja Sama & Kapabilitas"
            : "Frequently Asked Questions on Capabilities & Collaboration"}
        </h2>
      </div>

      <div className="flex flex-col gap-3 sm:gap-3.5">
        {items.map((item) => {
          const isOpen = openIds.has(item.id);
          return (
            <div
              key={item.id}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                isOpen
                  ? "bg-mono-surface-muted border-mono-border-hover shadow-xs"
                  : "bg-mono-surface-muted/60 border-mono-border-subtle hover:border-mono-border-hover hover:bg-mono-surface-muted"
              }`}
            >
              <button
                type="button"
                id={`faq-trigger-${item.id}`}
                onClick={() => toggleItem(item.id)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                className="w-full px-5 sm:px-6 py-4 sm:py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <span className="text-xs sm:text-sm font-semibold font-sans text-mono-text-primary group-hover:text-mono-accent transition-colors">
                  {item.question}
                </span>
                <span
                  className={`w-7 h-7 rounded-lg bg-mono-surface border border-mono-border-subtle flex items-center justify-center shrink-0 transition-transform duration-300 ${
                    isOpen ? "rotate-180 bg-mono-surface-muted" : ""
                  }`}
                >
                  <ChevronDown className="w-4 h-4 text-mono-text-secondary" />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="content"
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${item.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                      transition: {
                        height: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
                        opacity: { duration: 0.2, delay: 0.05 },
                      },
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                      transition: {
                        height: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
                        opacity: { duration: 0.15 },
                      },
                    }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 border-t border-mono-border-subtle/60">
                      {renderFormattedAnswer(item.answer)}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ContactFaqAccordion;


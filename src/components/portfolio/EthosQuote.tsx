"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface EthosQuoteProps {
  customQuoteEn?: string | null;
  customQuoteId?: string | null;
  align?: "left" | "center";
}

const DEFAULT_QUOTE_ID =
  "Setiap sistem harus dibangun di atas *akurasi data yang terverifikasi*, dirancang dengan *antarmuka yang jernih dan manusiawi*, serta diselesaikan dengan _disiplin kerja hingga tuntas_.";

const DEFAULT_QUOTE_EN =
  "Every system should stand on *verified data accuracy*, take shape through *clear and intuitive interfaces*, and be delivered with _start-to-finish execution discipline_.";

/**
 * Wraps text-node words inside [data-ethos-word] spans without modifying rich HTML tags or alignment,
 * and returns a cleanup callback that restores clean normalized text nodes (StrictMode safe).
 */
function wrapWordsForScrub(root: HTMLElement): {
  words: HTMLElement[];
  restore: () => void;
} {
  const existing = root.querySelectorAll("[data-ethos-word]");
  if (existing.length > 0) {
    return {
      words: Array.from(existing) as HTMLElement[],
      restore: () => {},
    };
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    if (current.nodeValue && current.nodeValue.trim().length > 0) {
      textNodes.push(current as Text);
    }
    current = walker.nextNode();
  }

  const createdSpans: HTMLElement[] = [];

  for (const node of textNodes) {
    const parent = node.parentNode;
    if (!parent) continue;

    const fragment = document.createDocumentFragment();
    const parts = (node.nodeValue || "").split(/(\s+)/);

    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        fragment.appendChild(document.createTextNode(part));
      } else {
        const span = document.createElement("span");
        span.setAttribute("data-ethos-word", "");
        span.className = "inline";
        span.textContent = part;
        fragment.appendChild(span);
        createdSpans.push(span);
      }
    }

    parent.replaceChild(fragment, node);
  }

  const restore = () => {
    for (const span of createdSpans) {
      const parent = span.parentNode;
      if (!parent) continue;
      parent.replaceChild(document.createTextNode(span.textContent || ""), span);
      parent.normalize();
    }
  };

  return { words: createdSpans, restore };
}

export function EthosQuote({
  customQuoteEn,
  customQuoteId,
  align = "left",
}: EthosQuoteProps) {
  const { language } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);

  const rawText =
    language === "id"
      ? customQuoteId?.trim() || customQuoteEn?.trim() || DEFAULT_QUOTE_ID
      : customQuoteEn?.trim() || DEFAULT_QUOTE_EN;

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    if (!container) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { words, restore } = wrapWordsForScrub(container);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        container,
        { y: 14 },
        {
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: container,
            start: "top 88%",
            once: true,
          },
        }
      );

      if (words.length > 0) {
        gsap.fromTo(
          words,
          { opacity: 0.22 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.06,
            scrollTrigger: {
              trigger: container,
              start: "top 85%",
              end: "bottom 54%",
              scrub: 0.55,
            },
          }
        );
      }
    }, container);

    return () => {
      ctx.revert();
      restore();
    };
  }, [rawText, language]);

  return (
    <div ref={containerRef} className={cn("w-full", align === "center" ? "mx-auto max-w-4xl" : "max-w-3xl")}>
      <RichTextContent
        key={`${language}:${rawText}`}
        as="blockquote"
        content={rawText}
        defaultAlign={align}
        parseMarkdownAccents={true}
        hyphenatePlain={true}
        lang={language === "id" ? "id" : "en"}
        className="font-sans text-xl sm:text-2xl md:text-3xl leading-relaxed text-slate-700 dark:text-slate-300 font-normal"
      />
    </div>
  );
}

"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Clock, Video, Lock, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import type { ContactPolicyItem } from "../types";

interface ContactCollaborationStepsProps {
  faqItems: ContactPolicyItem[];
  isId: boolean;
}

export function ContactCollaborationSteps({
  faqItems,
  isId,
}: ContactCollaborationStepsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  // Mouse drag-to-scroll states for desktop
  const isPointerDown = useRef(false);
  const startX = useRef(0);
  const scrollStart = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const scrollToIndex = useCallback((index: number) => {
    const el = containerRef.current;
    if (!el) return;
    const cards = Array.from(el.children) as HTMLElement[];
    const target = cards[index];
    if (!target) return;

    if (index === 0) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else if (index === cards.length - 1) {
      el.scrollTo({ left: Math.max(0, el.scrollWidth - el.clientWidth), behavior: "smooth" });
    } else {
      const targetScroll = target.offsetLeft - (el.clientWidth - target.clientWidth) / 2;
      el.scrollTo({ left: Math.max(0, targetScroll), behavior: "smooth" });
    }
    setActiveIndex(index);
  }, []);

  const updateScrollState = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);

    const cards = Array.from(el.children) as HTMLElement[];
    if (cards.length === 0) return;

    if (scrollLeft <= 8) {
      setActiveIndex(0);
      return;
    }

    if (scrollLeft + clientWidth >= scrollWidth - 8) {
      setActiveIndex(cards.length - 1);
      return;
    }

    const viewportCenter = scrollLeft + clientWidth / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const distance = Math.abs(cardCenter - viewportCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = idx;
      }
    });

    setActiveIndex(closestIndex);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = containerRef.current;
    if (!el) return;

    const onScroll = () => updateScrollState();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollByCard = (direction: "left" | "right") => {
    const nextIndex =
      direction === "left"
        ? Math.max(0, activeIndex - 1)
        : Math.min(faqItems.length - 1, activeIndex + 1);
    scrollToIndex(nextIndex);
  };

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const el = containerRef.current;
    if (!el) return;
    isPointerDown.current = true;
    startX.current = e.pageX - el.offsetLeft;
    scrollStart.current = el.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPointerDown.current) return;
    const el = containerRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startX.current) * 1.2;
    el.scrollLeft = scrollStart.current - walk;
    if (Math.abs(walk) > 5) {
      setIsDragging(true);
    }
  };

  const handleMouseUpOrLeave = () => {
    isPointerDown.current = false;
    setTimeout(() => setIsDragging(false), 50);
  };

  const getIcon = (type: ContactPolicyItem["icon"]) => {
    switch (type) {
      case "timer":
        return <Clock className="w-4 h-4 text-mono-text-primary" />;
      case "video":
        return <Video className="w-4 h-4 text-mono-text-primary" />;
      case "lock":
        return <Lock className="w-4 h-4 text-mono-text-primary" />;
      case "brief":
        return <FileText className="w-4 h-4 text-mono-text-primary" />;
      default:
        return <Clock className="w-4 h-4 text-mono-text-primary" />;
    }
  };

  return (
    <div className="mt-12 sm:mt-16 pt-8 sm:pt-12 border-t border-mono-border-subtle flex flex-col gap-6 sm:gap-8 w-full select-none">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="font-sans text-xs text-mono-text-muted font-medium">
            {isId ? "Panduan & Etika Komunikasi" : "Communication Guidelines & Ethics"}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-sans tracking-tight text-mono-text-primary">
            {isId
              ? "Panduan Kolaborasi & Ekspektasi Layanan"
              : "Collaboration Guidelines & Service Expectations"}
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="font-sans text-xs text-mono-text-muted hidden sm:inline-block">
            <span className="text-mono-text-primary font-semibold">
              {String(activeIndex + 1).padStart(2, "0")}
            </span>{" "}
            / {String(faqItems.length).padStart(2, "0")}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByCard("left")}
              disabled={!canScrollLeft}
              aria-label={isId ? "Geser ke kiri" : "Scroll left"}
              className={`min-w-[44px] min-h-[44px] w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-mono-surface border border-mono-border-subtle flex items-center justify-center transition-all touch-manipulation ${
                canScrollLeft
                  ? "hover:border-mono-border-hover hover:bg-mono-surface-muted text-mono-text-primary cursor-pointer active:scale-95"
                  : "opacity-35 text-mono-text-muted cursor-not-allowed"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("right")}
              disabled={!canScrollRight}
              aria-label={isId ? "Geser ke kanan" : "Scroll right"}
              className={`min-w-[44px] min-h-[44px] w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-mono-surface border border-mono-border-subtle flex items-center justify-center transition-all touch-manipulation ${
                canScrollRight
                  ? "hover:border-mono-border-hover hover:bg-mono-surface-muted text-mono-text-primary cursor-pointer active:scale-95"
                  : "opacity-35 text-mono-text-muted cursor-not-allowed"
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative w-full">
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className={`flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 pt-1 px-0.5 -mx-1 scrollbar-none ${
            isDragging ? "cursor-grabbing select-none" : "cursor-grab"
          }`}
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {faqItems.map((item, index) => {
            const isCardActive = activeIndex === index;
            return (
              <div
                key={item.step}
                onClick={() => {
                  if (!isDragging) scrollToIndex(index);
                }}
                className={`w-[85vw] max-w-[320px] sm:w-[340px] md:w-[360px] lg:w-[380px] shrink-0 snap-start bg-mono-surface-muted border rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all duration-200 select-none ${
                  isCardActive
                    ? "border-mono-border-hover shadow-2xs"
                    : "border-mono-border-subtle hover:border-mono-border-hover"
                }`}
              >
                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg bg-mono-surface border border-mono-border-subtle flex items-center justify-center text-mono-text-primary shrink-0">
                      {getIcon(item.icon)}
                    </div>
                    <span className="font-sans text-[11px] font-semibold text-mono-text-muted bg-mono-surface px-2.5 py-1 rounded-md border border-mono-border-subtle">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold font-sans text-mono-text-primary tracking-tight">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-mono-border-subtle/60 flex items-center justify-between text-[11px] font-sans text-mono-text-muted">
                  <span>{isId ? "Prinsip Kerja Sama" : "Engagement Principle"}</span>
                  <span className="text-mono-text-secondary font-medium">
                    {isId ? "Hari Kerja (Senin - Jumat)" : "Business Days (Mon - Fri)"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 pt-1">
        {faqItems.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => scrollToIndex(idx)}
            aria-label={isId ? `Ke panduan ${idx + 1}` : `Go to guide ${idx + 1}`}
            className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mono-border-hover rounded-full"
          >
            <span
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeIndex === idx
                  ? "w-7 bg-mono-text-primary"
                  : "w-1.5 bg-mono-border-subtle group-hover:bg-mono-border-hover"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default ContactCollaborationSteps;

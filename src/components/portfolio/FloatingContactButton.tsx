"use client";

import React, { useRef, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  animate,
  PanInfo,
} from "motion/react";
import {
  MessageSquare,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SpecularButton } from "@/components/ui/SpecularButton";

export function FloatingContactButton() {
  const router = useRouter();
  const pathname = usePathname();
  const { language } = useLanguage();
  const { theme } = useTheme();
  const isId = language === "id";
  const isDark = theme === "dark";

  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const dragDistanceRef = useRef(0);
  const [hasMoved, setHasMoved] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  const prefersReduced = useReducedMotion();

  const controls = useAnimationControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isHovered) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsHovered(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isHovered]);

  const handleDragStart = () => {
    isDraggingRef.current = true;
    dragDistanceRef.current = 0;
    setIsHovered(false);
  };

  const handleDrag = (_: any, info: PanInfo) => {
    dragDistanceRef.current = Math.hypot(info.offset.x, info.offset.y);
    if (!hasMoved && dragDistanceRef.current > 8) {
      setHasMoved(true);
    }
  };

  const handleDragEnd = () => {
    setTimeout(() => {
      isDraggingRef.current = false;
      dragDistanceRef.current = 0;
    }, 120);
  };

  const handleResetPosition = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    isDraggingRef.current = false;
    dragDistanceRef.current = 0;

    // Smoothly spring animate back to initial coordinates (0, 0)
    animate(x, 0, { type: "spring", stiffness: 350, damping: 25 });
    animate(y, 0, { type: "spring", stiffness: 350, damping: 25 });
    controls.start({
      x: 0,
      y: 0,
      transition: { type: "spring", stiffness: 350, damping: 25 },
    });
    setHasMoved(false);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isDraggingRef.current || dragDistanceRef.current > 6) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (pathname === "/contact") {
      const contactForm = document.getElementById("contact-form");
      if (contactForm) {
        contactForm.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    router.push("/contact");
  };

  if (!mounted || pathname === "/contact") return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden p-4 sm:p-6 pb-6 select-none"
      aria-label="Floating Contact Container"
    >
      <motion.div
        drag={!prefersReduced}
        animate={controls}
        dragConstraints={containerRef}
        dragElastic={0.12}
        dragMomentum={false}
        style={{ x, y }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsHovered(false);
          }
        }}
        whileHover={prefersReduced ? undefined : { scale: 1.05 }}
        whileTap={prefersReduced ? undefined : { scale: 0.95 }}
        whileDrag={prefersReduced ? undefined : { scale: 1.08 }}
        className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 pointer-events-auto touch-none group"
      >
        {/* Floating Tooltip Keterangan with AnimatePresence */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="absolute bottom-full right-0 mb-3 pointer-events-auto z-50 text-left select-none"
            >
              <div className="bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-slate-100 px-3.5 py-2.5 rounded-2xl backdrop-blur-xl shadow-2xl border border-slate-200/80 dark:border-slate-800 whitespace-nowrap flex flex-col gap-1 min-w-[190px]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 font-semibold text-xs text-sky-700 dark:text-sky-400">
                    <MessageSquare className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                    <span>{isId ? "Hubungi Saya" : "Get in Touch"}</span>
                  </div>
                  {hasMoved && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={handleResetPosition}
                      className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-md bg-sky-500/10 hover:bg-sky-700 text-sky-700 dark:text-sky-400 hover:text-white border border-sky-500/30 text-xs font-sans font-medium transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>{isId ? "Reset" : "Reset"}</span>
                    </button>
                  )}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-sans tracking-tight">
                  {hasMoved
                    ? (isId ? "Klik Reset atau dobel-klik tombol" : "Click Reset or double-click button")
                    : (isId ? "Tahan untuk geser · Klik untuk kontak" : "Drag to move · Click to contact")}
                </div>
              </div>
              {/* Tooltip Caret Pointer (aligned to center of circle at right-6) */}
              <div className="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] border-t-white/95 dark:border-t-slate-900/95 absolute right-6 -bottom-1.5 pointer-events-none" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Specular Contact Button */}
        <SpecularButton
          size="none"
          radius={28}
          followMouse={!prefersReduced}
          proximity={240}
          blur={16}
          embossed={true}
          tilt3d={!prefersReduced}
          isDark={isDark}
          lineColor={isDark ? "#38bdf8" : "#0284c7"}
          baseColor={isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(2, 132, 199, 0.2)"}
          glow={1.3}
          thickness={1.5}
          intensity={1.3}
          idleIntensity={0.4}
          onClick={handleClick}
          onDoubleClick={handleResetPosition}
          className="relative w-14 h-14 rounded-full bg-white/95 dark:bg-slate-900/95 cursor-pointer sm:cursor-grab sm:active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          aria-label={isId ? "Hubungi Saya" : "Contact Me"}
          title={isId ? "Hubungi Saya" : "Get in Touch"}
        >
          <MessageSquare
            className="w-5 h-5 text-slate-800 dark:text-sky-400 transition-transform group-hover:scale-110 duration-200"
            aria-hidden="true"
            style={{
              filter: isDark
                ? "drop-shadow(0 1.5px 2px rgba(0, 0, 0, 0.85)) drop-shadow(0 -0.5px 0.5px rgba(56, 189, 248, 0.45))"
                : "drop-shadow(0 1.5px 2px rgba(15, 23, 42, 0.25)) drop-shadow(0 -0.5px 0.5px rgba(255, 255, 255, 0.9))",
            }}
          />
        </SpecularButton>

        {/* Reset Button Badge (Accessible 44x44 touch target when moved away from default corner) */}
        {hasMoved && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={handleResetPosition}
            aria-label={isId ? "Kembalikan tombol kontak ke sudut kanan bawah" : "Reset contact button position"}
            title={isId ? "Kembalikan ke sudut kanan bawah" : "Reset to default corner"}
            className="absolute -top-3 -left-3 w-11 h-11 rounded-full flex items-center justify-center cursor-pointer z-10 group/reset"
          >
            <span className="w-7 h-7 rounded-full bg-slate-900 dark:bg-slate-800 text-sky-400 group-hover/reset:text-white group-hover/reset:bg-sky-700 border border-sky-500/40 shadow-md flex items-center justify-center transition-colors">
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        )}
      </motion.div>
    </div>
  );
}

export default FloatingContactButton;

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Plus, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminFloatingActionButtonProps {
  /** Ikon utama FAB (default: Plus) */
  icon?: React.ReactNode;
  /** Label teks tombol */
  label: string;
  /** Link tujuan navigasi (jika menggunakan router link) */
  href?: string;
  /** Callback klik tombol (jika bukan link) */
  onClick?: () => void;
  /** Varian warna tombol */
  variant?: "primary" | "purple" | "emerald" | "amber";
  /** Apakah hanya muncul setelah scroll tertentu (dalam px) */
  scrollThreshold?: number;
  /** Apakah menyertakan tombol cepat scroll ke atas di sampingnya */
  enableScrollTop?: boolean;
  /** Posisi bottom (default: 6 / 24px) */
  className?: string;
}

export function AdminFloatingActionButton({
  icon = <Plus className="w-5 h-5" />,
  label,
  href,
  onClick,
  variant = "primary",
  scrollThreshold = 0,
  enableScrollTop = true,
  className,
}: AdminFloatingActionButtonProps) {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isVisible, setIsVisible] = useState(scrollThreshold === 0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      if (scrollThreshold > 0) {
        setIsVisible(scrollY > scrollThreshold);
      }
      setShowScrollTop(scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrollThreshold]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const variantStyles = {
    primary:
      "bg-[#800020] hover:bg-[#990026] text-white shadow-[#800020]/25 border-rose-500/30",
    purple:
      "bg-purple-600 hover:bg-purple-500 text-white shadow-purple-600/25 border-purple-400/30",
    emerald:
      "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25 border-emerald-400/30",
    amber:
      "bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/25 border-amber-300/30",
  }[variant];

  if (!isVisible && scrollThreshold > 0) return null;

  const ButtonContent = (
    <motion.button
      type="button"
      onClick={href ? undefined : onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "flex items-center gap-2.5 h-12 px-4 rounded-full shadow-xl border backdrop-blur-md transition-all duration-200 cursor-pointer select-none font-medium text-xs sm:text-sm font-geist",
        variantStyles
      )}
      title={label}
    >
      <span className="shrink-0">{icon}</span>
      <span className="whitespace-nowrap tracking-wide">{label}</span>
    </motion.button>
  );

  return (
    <div
      className={cn(
        "fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 flex items-center gap-2.5 pointer-events-auto",
        className
      )}
    >
      {/* Optional Scroll To Top Button */}
      <AnimatePresence>
        {enableScrollTop && showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8, x: 10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 10 }}
            transition={{ duration: 0.18 }}
            onClick={scrollToTop}
            className="w-10 h-10 rounded-full bg-white/90 dark:bg-[#1f1f23]/90 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-white/10 shadow-lg backdrop-blur-md flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Kembali ke atas"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Main Action FAB */}
      {href ? (
        <Link href={href} className="inline-block">
          {ButtonContent}
        </Link>
      ) : (
        ButtonContent
      )}
    </div>
  );
}

export default AdminFloatingActionButton;

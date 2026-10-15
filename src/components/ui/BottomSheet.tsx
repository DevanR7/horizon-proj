"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { motion, AnimatePresence, useDragControls, PanInfo } from "motion/react";
import { cn } from "@/lib/utils";

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxHeight?: string;
  className?: string;
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  description,
  headerExtra,
  children,
  footer,
  maxHeight = "max-h-[92vh]",
  className,
}: BottomSheetProps) {
  const dragControls = useDragControls();
  const [mounted, setMounted] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setIsDismissing(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 75 || info.velocity.y > 220) {
      setIsDismissing(true);
      onClose();
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="bottomsheet-portal-backdrop-wrapper"
          exit={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[9999] overflow-hidden flex flex-col justify-end items-center pointer-events-none"
        >
          {/* Light Backdrop with subtle blur */}
          <motion.div
            key="bottomsheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="fixed inset-0 bg-black/40 dark:bg-black/50 backdrop-blur-sm -z-10 pointer-events-auto"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Interactive Draggable Sheet */}
          <motion.div
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragSnapToOrigin={!isDismissing}
            dragElastic={{ top: 0.04, bottom: 0.85 }}
            onDragEnd={handleDragEnd}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{
              y: "100%",
              transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] },
            }}
            transition={{
              type: "spring",
              damping: 32,
              stiffness: 340,
              mass: 0.8,
            }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "pointer-events-auto w-full max-w-2xl bg-[#faf9fb] dark:bg-[#141211] border-t border-x border-stone-200 dark:border-[#2E2A27] rounded-t-[28px] shadow-2xl flex flex-col will-change-transform overflow-hidden",
              maxHeight,
              className
            )}
          >
            {/* Draggable Handle Header Area */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex flex-col items-center pt-3 pb-1 cursor-grab active:cursor-grabbing touch-none select-none group w-full shrink-0"
              title="Tahan dan geser untuk menutup"
            >
              <div className="w-12 h-1.5 rounded-full bg-stone-300 dark:bg-stone-700 group-hover:bg-stone-400 dark:group-hover:bg-stone-500 group-hover:w-16 active:scale-95 transition-all duration-200" />
            </div>

            {(title || headerExtra) && (
              <div
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest("button, a, input, select, textarea")) return;
                  dragControls.start(e);
                }}
                className="flex items-center justify-between px-6 pb-3 border-b border-stone-200 dark:border-[#27272a] shrink-0 cursor-grab active:cursor-grabbing touch-none select-none"
              >
                <div className="min-w-0 pr-4 flex-1">
                  {headerExtra && <div className="mb-1">{headerExtra}</div>}
                  {title && (
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-geist truncate">
                      {title}
                    </h3>
                  )}
                  {description && (
                    <p className="text-xs text-stone-500 dark:text-[#a1a1aa] mt-0.5">
                      {description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100 dark:text-[#71717a] dark:hover:text-white dark:hover:bg-[#27272a] transition-colors cursor-pointer"
                  aria-label="Tutup sheet"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="p-6 overflow-y-auto flex-1 text-xs">{children}</div>

            {footer && (
              <div className="px-6 py-4 border-t border-stone-200 dark:border-[#27272a] bg-stone-50/70 dark:bg-[#141417]/70 rounded-b-2xl shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default BottomSheet;

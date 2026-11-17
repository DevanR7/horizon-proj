"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { motion, AnimatePresence, useDragControls, PanInfo } from "motion/react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl";
  asBottomSheetOnMobile?: boolean;
  variant?: "bottomsheet" | "dialog" | "auto";
  showCloseButton?: boolean;
  closeButtonLabel?: string;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
  backdropClassName?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  headerExtra,
  children,
  footer,
  maxWidth = "lg",
  asBottomSheetOnMobile = true,
  variant = "auto",
  showCloseButton = true,
  closeButtonLabel = "Tutup",
  className,
  headerClassName,
  bodyClassName,
  footerClassName,
  backdropClassName,
}: ModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mql = window.matchMedia("(max-width: 767px)");
    const checkMobile = () => {
      setIsMobile(mql.matches);
    };
    checkMobile();
    mql.addEventListener("change", checkMobile);
    return () => mql.removeEventListener("change", checkMobile);
  }, []);

  // Reset dismissing flag only when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsDismissing(false);
    }
  }, [isOpen]);

  // Keyboard navigation (ESC key) and body scroll lock with scrollbar compensation
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    const originalDocOverflow = document.documentElement.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.style.overflow = originalDocOverflow;
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Handle drag to dismiss on bottom sheet mode without snap-back jump
  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 75 || info.velocity.y > 220) {
      setIsDismissing(true);
      onClose();
    }
  };

  const maxWidthClasses = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-xl",
    xl: "sm:max-w-2xl",
    "2xl": "sm:max-w-3xl",
    "3xl": "sm:max-w-4xl",
    "4xl": "sm:max-w-5xl",
    "5xl": "sm:max-w-6xl",
    "6xl": "sm:max-w-7xl",
  }[maxWidth];

  const isBottomSheet =
    variant === "bottomsheet" ||
    (asBottomSheetOnMobile && isMobile);

  const hasHeader = title || description || headerExtra || showCloseButton;

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-portal-backdrop-wrapper"
          exit={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className={cn(
            "fixed inset-0 z-[9999] overflow-hidden flex pointer-events-none",
            isBottomSheet
              ? "flex-col justify-end items-center"
              : "items-center justify-center p-3 sm:p-6 md:p-8"
          )}
        >
          {/* Subtle Translucent Backdrop */}
          <motion.div
            key="modal-portal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className={cn(
              "fixed inset-0 bg-black/40 dark:bg-black/50 backdrop-blur-sm -z-10 pointer-events-auto",
              backdropClassName
            )}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Modal / Bottom Sheet Container */}
          <motion.div
            ref={contentRef}
            drag={isBottomSheet ? "y" : false}
            dragControls={isBottomSheet ? dragControls : undefined}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragSnapToOrigin={!isDismissing}
            dragElastic={{ top: 0.04, bottom: 0.85 }}
            onDragEnd={isBottomSheet ? handleDragEnd : undefined}
            initial={
              isBottomSheet
                ? { y: "100%" }
                : { opacity: 0, scale: 0.95, y: 16 }
            }
            animate={
              isBottomSheet
                ? { y: 0 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              isBottomSheet
                ? {
                    y: "100%",
                    transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] },
                  }
                : {
                    opacity: 0,
                    scale: 0.96,
                    y: 12,
                    transition: { duration: 0.18, ease: "easeIn" },
                  }
            }
            transition={
              isBottomSheet
                ? {
                    type: "spring",
                    damping: 32,
                    stiffness: 340,
                    mass: 0.8,
                  }
                : {
                    type: "spring",
                    damping: 32,
                    stiffness: 380,
                    mass: 0.7,
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "pointer-events-auto relative w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col will-change-transform overflow-hidden",
              isBottomSheet
                ? "max-h-[92vh] rounded-t-[28px] border-b-0"
                : "max-h-[88vh] rounded-3xl m-auto",
              maxWidthClasses,
              className
            )}
          >
            {/* Draggable Drawer Handle Bar (visible in Bottom Sheet mode) */}
            {isBottomSheet && (
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="flex flex-col items-center pt-3 pb-1 cursor-grab active:cursor-grabbing touch-none select-none group w-full shrink-0"
                title="Tahan dan geser untuk menutup"
              >
                <div className="w-12 h-1.5 rounded-full bg-stone-300 dark:bg-stone-700 group-hover:bg-stone-400 dark:group-hover:bg-stone-500 group-hover:w-16 active:scale-95 transition-all duration-200" />
              </div>
            )}

            {/* Sticky Modal Header */}
            {hasHeader && (
              <div
                onPointerDown={(e) => {
                  if (!isBottomSheet) return;
                  if ((e.target as HTMLElement).closest("button, a, input, select, textarea")) return;
                  dragControls.start(e);
                }}
                className={cn(
                  "sticky top-0 z-20 flex items-center justify-between px-5 sm:px-8 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shrink-0",
                  isBottomSheet && "cursor-grab active:cursor-grabbing touch-none select-none",
                  headerClassName
                )}
              >
                <div className="flex-1 min-w-0 pr-4">
                  {headerExtra && <div className="mb-1.5">{headerExtra}</div>}
                  {title && (
                    <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight font-geist">
                      {title}
                    </div>
                  )}
                  {description && (
                    <p className="text-xs text-stone-500 dark:text-[#A8A29E] mt-0.5">
                      {description}
                    </p>
                  )}
                </div>

                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] min-w-[44px] p-2 sm:p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 shadow-sm hover:scale-105 transition-all cursor-pointer shrink-0 flex items-center justify-center group"
                    aria-label={closeButtonLabel}
                    title={`${closeButtonLabel} (Esc)`}
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700 dark:text-slate-200 group-hover:rotate-90 transition-transform duration-200" />
                  </button>
                )}
              </div>
            )}

            {/* Modal Scrollable Body */}
            <div
              className={cn(
                "px-5 sm:px-8 py-5 sm:py-6 overflow-y-auto overflow-x-hidden flex-1 text-xs min-w-0 max-w-full text-left",
                isBottomSheet && !footer && "pb-[max(1.5rem,env(safe-area-inset-bottom))]",
                bodyClassName
              )}
            >
              {children}
            </div>

            {/* Sticky / Fixed Footer */}
            {footer && (
              <div
                className={cn(
                  "sticky bottom-0 z-20 px-5 sm:px-8 py-3.5 sm:py-4 border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shrink-0",
                  isBottomSheet && "pb-[max(1.25rem,env(safe-area-inset-bottom))]",
                  footerClassName
                )}
              >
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

export default Modal;

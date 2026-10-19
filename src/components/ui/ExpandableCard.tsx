"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

export interface ExpandableCardProps {
  /** Card header title */
  title: React.ReactNode;
  /** Optional subtitle or description text */
  description?: React.ReactNode;
  /** Optional left icon */
  icon?: React.ReactNode;
  /** Optional badge on header right (e.g. "Opsional", "Lengkap") */
  badge?: React.ReactNode;
  /** Optional action buttons placed before the chevron */
  headerActions?: React.ReactNode;
  /** Default expansion state when uncontrolled */
  defaultExpanded?: boolean;
  /** Controlled expansion state */
  expanded?: boolean;
  /** Callback when expansion state changes */
  onToggle?: (expanded: boolean) => void;
  /** Children elements inside the collapsible card body */
  children: React.ReactNode;
  /** Additional container classes */
  className?: string;
  /** Header container classes */
  headerClassName?: string;
  /** Body container classes */
  bodyClassName?: string;
}

export function ExpandableCard({
  title,
  description,
  icon,
  badge,
  headerActions,
  defaultExpanded = true,
  expanded: controlledExpanded,
  onToggle,
  children,
  className,
  headerClassName,
  bodyClassName,
}: ExpandableCardProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);

  const isControlled = controlledExpanded !== undefined;
  const isExpanded = isControlled ? controlledExpanded : internalExpanded;
  const [isBodyOverflowVisible, setIsBodyOverflowVisible] = useState(defaultExpanded);

  const handleToggle = () => {
    const next = !isExpanded;
    if (isExpanded) {
      setIsBodyOverflowVisible(false);
    }
    if (!isControlled) {
      setInternalExpanded(next);
    }
    onToggle?.(next);
  };

  return (
    <div
      className={cn(
        "rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/80 dark:border-white/10 shadow-sm transition-colors duration-200",
        isBodyOverflowVisible ? "overflow-visible" : "overflow-hidden",
        className
      )}
    >
      {/* Header bar (Clickable to Toggle) */}
      <div
        onClick={handleToggle}
        className={cn(
          "w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer select-none transition-colors hover:bg-zinc-50/80 dark:hover:bg-[#1f1f23]/60",
          isExpanded ? "rounded-t-2xl" : "rounded-2xl",
          headerClassName
        )}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleToggle();
          }
        }}
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3 min-w-0">
          {icon && (
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 shrink-0">
              {icon}
            </div>
          )}

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
                {title}
              </span>
              {badge && <div>{badge}</div>}
            </div>

            {description && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans mt-0.5 truncate">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Right side: Header actions & smooth animated chevron */}
        <div className="flex items-center gap-2.5 shrink-0">
          {headerActions && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center"
            >
              {headerActions}
            </div>
          )}

          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition-colors",
              isExpanded && "text-purple-600 dark:text-purple-400"
            )}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </div>
      </div>

      {/* Smooth Accordion Body with AnimatePresence & Height Interpolation */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="expandable-body"
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: 1,
              height: "auto",
              transition: {
                height: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.24, delay: 0.04, ease: "easeOut" },
              },
            }}
            exit={{
              opacity: 0,
              height: 0,
              transition: {
                height: { duration: 0.26, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.16, ease: "easeIn" },
              },
            }}
            onAnimationComplete={() => {
              if (isExpanded) {
                setIsBodyOverflowVisible(true);
              }
            }}
            className={cn(
              "border-t border-zinc-100 dark:border-white/5",
              isBodyOverflowVisible ? "overflow-visible" : "overflow-hidden"
            )}
          >
            <div
              className={cn(
                "p-5 sm:p-6 flex flex-col gap-5",
                bodyClassName
              )}
            >
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ExpandableCard;

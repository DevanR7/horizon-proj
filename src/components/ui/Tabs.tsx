"use client";

import React, {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// ==========================================
// 1. COMPOUND TABS PATTERN (Shadcn + Motion)
// ==========================================

interface TabsContextType {
  value: string;
  onValueChange: (val: string) => void;
  variant?: "pill" | "underline";
  size?: "sm" | "md" | "lg";
  instanceId: string;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

export interface TabsProps {
  value: string;
  onValueChange: (val: string) => void;
  variant?: "pill" | "underline";
  size?: "sm" | "md" | "lg";
  id?: string;
  className?: string;
  children: ReactNode;
}

export function Tabs({
  value,
  onValueChange,
  variant = "pill",
  size = "md",
  id,
  className,
  children,
}: TabsProps) {
  const generatedId = useId();
  // Sanitize colons from useId to guarantee stable DOM & motion projection IDs
  const cleanId = (id || generatedId).replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <TabsContext.Provider value={{ value, onValueChange, variant, size, instanceId: cleanId }}>
      <LayoutGroup id={cleanId}>
        <div className={cn("max-w-full min-w-0 w-full", className)}>{children}</div>
      </LayoutGroup>
    </TabsContext.Provider>
  );
}

export interface TabsListProps {
  className?: string;
  children: ReactNode;
}

export function TabsList({ className = "", children }: TabsListProps) {
  const ctx = useContext(TabsContext);
  const variant = ctx?.variant || "pill";

  const listRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasDraggedRef = useRef(false);

  const checkScroll = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const canLeft = el.scrollLeft > 2;
    const canRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setCanScrollLeft(canLeft);
    setCanScrollRight(canRight);
  }, []);

  // Listen for scroll, resize, and native non-passive wheel event
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    checkScroll();

    el.addEventListener("scroll", checkScroll, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        checkScroll();
      });
      resizeObserver.observe(el);
      Array.from(el.children).forEach((child) => resizeObserver?.observe(child));
    }

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      if (el.scrollWidth <= el.clientWidth) return;

      const canLeft = el.scrollLeft > 2;
      const canRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;

      if ((e.deltaY < 0 && canLeft) || (e.deltaY > 0 && canRight)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
        checkScroll();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      el.removeEventListener("scroll", checkScroll);
      el.removeEventListener("wheel", onWheel);
      resizeObserver?.disconnect();
    };
  }, [checkScroll]);

  // Mouse drag-to-scroll handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = listRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;

    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const el = listRef.current;
    if (!el) return;

    const x = e.pageX - el.offsetLeft;
    const walk = x - startXRef.current;

    if (Math.abs(walk) > 4) {
      hasDraggedRef.current = true;
      el.scrollLeft = scrollLeftRef.current - walk;
      checkScroll();
    }
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (hasDraggedRef.current) {
      e.stopPropagation();
      e.preventDefault();
      hasDraggedRef.current = false;
    }
  };

  const scrollLeftBy = () => {
    if (listRef.current) {
      listRef.current.scrollBy({ left: -180, behavior: "smooth" });
    }
  };

  const scrollRightBy = () => {
    if (listRef.current) {
      listRef.current.scrollBy({ left: 180, behavior: "smooth" });
    }
  };

  const isUnderline = variant === "underline";

  return (
    <div className="relative max-w-full min-w-0 flex items-center group/tabs">
      {/* Left Chevron Button with Gradient Mask */}
      {canScrollLeft && (
        <div
          className={cn(
            "absolute left-0 inset-y-0 flex items-center pr-6 pl-1 z-20 pointer-events-none transition-opacity",
            isUnderline
              ? "bg-gradient-to-r from-white via-white/95 dark:from-[#18181b] dark:via-[#18181b]/95 to-transparent"
              : "bg-gradient-to-r from-zinc-100 via-zinc-100/95 dark:from-[#121216] dark:via-[#121216]/95 to-transparent rounded-l-xl"
          )}
        >
          <button
            type="button"
            onClick={scrollLeftBy}
            className="p-1 rounded-full bg-white dark:bg-zinc-800 shadow-md text-zinc-700 dark:text-zinc-200 hover:text-[#800020] dark:hover:text-[#ffb2b6] hover:scale-110 active:scale-95 transition-all pointer-events-auto border border-zinc-200/90 dark:border-white/10 cursor-pointer"
            title="Geser menu ke kiri"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Scrollable Tab List Container */}
      <div
        ref={listRef}
        role="tablist"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onClickCapture={handleClickCapture}
        className={cn(
          "max-w-full min-w-0 overflow-x-auto select-none overscroll-x-contain scrollbar-none",
          isUnderline
            ? "flex items-center gap-2 border-b border-zinc-200 dark:border-[#27272a] pb-px w-full"
            : "inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-[#121216] border border-zinc-200/80 dark:border-white/[0.08] backdrop-blur-md shadow-xs",
          canScrollLeft || canScrollRight ? "cursor-grab active:cursor-grabbing" : "",
          className
        )}
      >
        {children}
      </div>

      {/* Right Chevron Button with Gradient Mask */}
      {canScrollRight && (
        <div
          className={cn(
            "absolute right-0 inset-y-0 flex items-center pl-6 pr-1 z-20 pointer-events-none transition-opacity",
            isUnderline
              ? "bg-gradient-to-l from-white via-white/95 dark:from-[#18181b] dark:via-[#18181b]/95 to-transparent"
              : "bg-gradient-to-l from-zinc-100 via-zinc-100/95 dark:from-[#121216] dark:via-[#121216]/95 to-transparent rounded-r-xl"
          )}
        >
          <button
            type="button"
            onClick={scrollRightBy}
            className="p-1 rounded-full bg-white dark:bg-zinc-800 shadow-md text-zinc-700 dark:text-zinc-200 hover:text-[#800020] dark:hover:text-[#ffb2b6] hover:scale-110 active:scale-95 transition-all pointer-events-auto border border-zinc-200/90 dark:border-white/10 cursor-pointer"
            title="Geser menu ke kanan"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export interface TabsTriggerProps {
  value: string;
  icon?: ReactNode;
  badge?: number | string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function TabsTrigger({
  value,
  icon,
  badge,
  disabled = false,
  className = "",
  children,
}: TabsTriggerProps) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("TabsTrigger must be used within Tabs");

  const { value: activeValue, onValueChange, variant, size, instanceId } = ctx;
  const isActive = activeValue === value;
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Auto-scroll the active tab into view within its horizontal scrollable container ONLY
  useEffect(() => {
    if (isActive && buttonRef.current) {
      const timer = setTimeout(() => {
        const btn = buttonRef.current;
        if (!btn) return;
        const parent = btn.closest("[role='tablist']") as HTMLElement | null;
        if (parent && parent.scrollWidth > parent.clientWidth) {
          const btnLeft = btn.offsetLeft;
          const btnRight = btnLeft + btn.offsetWidth;
          const parentLeft = parent.scrollLeft;
          const parentRight = parentLeft + parent.clientWidth;

          if (btnLeft < parentLeft) {
            parent.scrollTo({ left: btnLeft - 12, behavior: "smooth" });
          } else if (btnRight > parentRight) {
            parent.scrollTo({
              left: btnRight - parent.clientWidth + 12,
              behavior: "smooth",
            });
          }
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isActive]);

  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-xs gap-2",
    lg: "px-5 py-2.5 text-sm gap-2.5",
  }[size || "md"];

  if (variant === "underline") {
    return (
      <button
        ref={buttonRef}
        type="button"
        role="tab"
        aria-selected={isActive}
        disabled={disabled}
        onClick={() => onValueChange(value)}
        className={`relative flex items-center font-medium cursor-pointer whitespace-nowrap shrink-0 pb-2.5 pt-1.5 px-3.5 transition-colors duration-150 select-none ${sizeClasses} ${
          isActive
            ? "text-[#800020] dark:text-[#ffb2b6]"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
      >
        {icon && <span className="relative z-10 shrink-0">{icon}</span>}
        <span className="relative z-10">{children}</span>
        {badge !== undefined && (
          <span
            className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10px] font-geist leading-none transition-colors ${
              isActive
                ? "bg-[#800020]/15 text-[#800020] dark:text-[#ffb2b6] font-semibold"
                : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-500 font-medium"
            }`}
          >
            {badge}
          </span>
        )}
        {isActive && (
          <motion.div
            layoutId={`${instanceId}-underline`}
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 32,
              mass: 0.6,
            }}
            className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#800020] dark:bg-[#ffb2b6] rounded-full shadow-[0_0_12px_rgba(128,0,32,0.5)] z-20"
          />
        )}
      </button>
    );
  }

  // Pill variant with smooth liquid spring sliding indicator
  // Note: font-medium is used on both active & inactive states to prevent width jumping
  return (
    <button
      ref={buttonRef}
      type="button"
      role="tab"
      aria-selected={isActive}
      disabled={disabled}
      onClick={() => onValueChange(value)}
      className={`relative inline-flex items-center font-medium rounded-lg cursor-pointer whitespace-nowrap shrink-0 select-none transition-colors duration-150 ${sizeClasses} ${
        isActive
          ? "text-zinc-900 dark:text-white font-semibold"
          : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
    >
      {/* Sliding Active Pill Background */}
      {isActive && (
        <motion.div
          layoutId={`${instanceId}-pill`}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 32,
            mass: 0.6,
          }}
          className="absolute inset-0 rounded-lg bg-white dark:bg-[#1e1e24] shadow-sm shadow-black/10 dark:shadow-black/20 border border-zinc-200/90 dark:border-white/[0.12] z-0"
        />
      )}

      {/* Button Content (anchored above the sliding background) */}
      <span className="relative z-10 flex items-center gap-2">
        {icon && <span className="shrink-0">{icon}</span>}
        <span>{children}</span>
        {badge !== undefined && (
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-geist leading-none transition-colors ${
              isActive
                ? "bg-[#800020]/15 text-[#800020] dark:text-[#ffb2b6] font-semibold"
                : "bg-zinc-200/80 dark:bg-zinc-800 text-zinc-500 font-medium"
            }`}
          >
            {badge}
          </span>
        )}
      </span>
    </button>
  );
}

export interface TabsContentProps {
  value: string;
  className?: string;
  children: ReactNode;
}

export function TabsContent({ value, className = "", children }: TabsContentProps) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("TabsContent must be used within Tabs");

  if (ctx.value !== value) return null;

  return (
    <motion.div
      role="tabpanel"
      initial={{ opacity: 0, y: 8, filter: "blur(2px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -8, filter: "blur(2px)" }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={`focus-visible:outline-none ${className}`}
    >
      {children}
    </motion.div>
  );
}

// ==========================================
// 2. CONVENIENCE DECLARATIVE TAB SWITCHER
// ==========================================

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: number | string;
  disabled?: boolean;
}

export interface TabSwitcherProps<T extends string = string> {
  tabs: TabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  variant?: "pill" | "underline";
  size?: "sm" | "md" | "lg";
  id?: string;
  className?: string;
  fullWidth?: boolean;
}

export function TabSwitcher<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  variant = "pill",
  size = "md",
  id,
  className = "",
  fullWidth = false,
}: TabSwitcherProps<T>) {
  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) => onChange(val as T)}
      variant={variant}
      size={size}
      id={id}
      className={cn("max-w-full min-w-0", fullWidth ? "w-full flex" : "w-auto inline-flex", className)}
    >
      <TabsList className={fullWidth ? "w-full" : ""}>
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.id}
            value={tab.id}
            icon={tab.icon}
            badge={tab.badge}
            disabled={tab.disabled}
            className={fullWidth ? "flex-1 min-w-fit justify-center shrink-0" : "shrink-0"}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

// ==========================================
// 3. TAB CONTENT TRANSITION CONTAINER
// ==========================================

export interface TabPanelProps {
  tabKey: string;
  className?: string;
  children: ReactNode;
}

export function TabPanel({ tabKey, className = "", children }: TabPanelProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={tabKey}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}


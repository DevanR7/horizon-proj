"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { Clock, ChevronUp, ChevronDown, X } from "lucide-react";

// ─── Helpers ───────────────────────────────────────────────────────

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function parseTime(str: string): { hours: number; minutes: number } | null {
  if (!str) return null;
  const match = str.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return { hours, minutes };
}

function formatTime(hours: number, minutes: number): string {
  return `${pad2(hours)}:${pad2(minutes)}`;
}

// ─── Component ─────────────────────────────────────────────────────

export interface TimePickerProps {
  /** Time string "HH:mm" (24h) */
  value?: string;
  /** Callback with time string "HH:mm" */
  onChange?: (value: string) => void;
  /** Field label */
  label?: string;
  /** Error message */
  error?: string;
  /** Helper text below field */
  helperText?: string;
  /** Icon to the left of the input */
  leftIcon?: React.ReactNode;
  /** Input placeholder */
  placeholder?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Whether the field is disabled */
  disabled?: boolean;
  /** Step in minutes for up/down arrows */
  minuteStep?: number;
  /** Additional class on the root */
  className?: string;
  /** Input name for form data */
  name?: string;
}

export function TimePicker({
  value = "",
  onChange,
  label,
  error,
  helperText,
  leftIcon,
  placeholder = "Pilih waktu...",
  required,
  disabled,
  minuteStep = 5,
  className,
  name,
}: TimePickerProps) {
  const parsed = parseTime(value);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hours, setHours] = useState(parsed?.hours ?? 0);
  const [minutes, setMinutes] = useState(parsed?.minutes ?? 0);

  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
  }>({ left: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync internal state when value changes externally
  useEffect(() => {
    const p = parseTime(value);
    if (p) {
      setHours(p.hours);
      setMinutes(p.minutes);
    }
  }, [value]);

  // Viewport-relative positioning
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const dropdownWidth = 240;
    const dropdownHeight = 220;

    let left = rect.left;
    if (typeof window !== "undefined") {
      if (window.innerWidth < 260) {
        left = 8;
      } else if (left + dropdownWidth > window.innerWidth - 12) {
        left = Math.max(12, rect.right - dropdownWidth);
      }
      if (left < 12) {
        left = 12;
      }

      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      let top: number | undefined;
      let bottom: number | undefined;

      if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
        bottom = window.innerHeight - rect.top + 6;
      } else {
        top = rect.bottom + 6;
      }

      setCoords({ top, bottom, left });
    }
  }, []);

  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Keep anchored on scroll or resize
  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleScrollOrResize = () => {
      updatePosition();
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, updatePosition]);

  const applyTime = (h: number, m: number) => {
    setHours(h);
    setMinutes(m);
    onChange?.(formatTime(h, m));
  };

  const incrementHour = () => {
    applyTime((hours + 1) % 24, minutes);
  };

  const decrementHour = () => {
    applyTime((hours - 1 + 24) % 24, minutes);
  };

  const incrementMinute = () => {
    let next = minutes + minuteStep;
    let h = hours;
    if (next >= 60) {
      next = next % 60;
      h = (h + 1) % 24;
    }
    applyTime(h, next);
  };

  const decrementMinute = () => {
    let next = minutes - minuteStep;
    let h = hours;
    if (next < 0) {
      next = 60 + next;
      h = (h - 1 + 24) % 24;
    }
    applyTime(h, next);
  };

  const clearTime = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.("");
  };

  const setNow = () => {
    const now = new Date();
    applyTime(now.getHours(), Math.floor(now.getMinutes() / minuteStep) * minuteStep);
  };

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {label && (
        <label className="font-semibold text-zinc-700 dark:text-[#ddc0c0] uppercase tracking-wider text-[11px] font-sans">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Hidden input for form data */}
      {name && <input type="hidden" name={name} value={value} />}

      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleOpen}
        disabled={disabled}
        className={cn(
          "group relative flex items-center w-full rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] transition-all overflow-hidden text-left cursor-pointer",
          open && "border-[#800020] ring-1 ring-[#800020]",
          error && "border-rose-500 ring-1 ring-rose-500",
          disabled && "opacity-50 bg-zinc-100 dark:bg-zinc-900 pointer-events-none cursor-not-allowed"
        )}
      >
        <div
          className={cn(
            "h-10 flex items-center justify-center text-zinc-500 dark:text-[#a1a1aa] shrink-0 select-none transition-colors",
            "px-3 bg-zinc-100/80 dark:bg-[#16161a] border-r border-zinc-200 dark:border-[#27272a]",
            open && "text-[#800020] dark:text-[#ffb2b6]"
          )}
        >
          {leftIcon ?? <Clock className="w-4 h-4" />}
        </div>

        <span
          className={cn(
            "flex-1 h-10 flex items-center px-3 text-xs font-sans transition-all",
            parsed
              ? "text-zinc-900 dark:text-white"
              : "text-zinc-400 dark:text-[#574142]"
          )}
        >
          {parsed ? formatTime(parsed.hours, parsed.minutes) : placeholder}
        </span>

        {parsed && !disabled && (
          <div
            role="button"
            tabIndex={-1}
            onClick={clearTime}
            className="pr-3 pl-1 flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </div>
        )}
      </button>

      {/* Time Selector Dropdown (Portal) */}
      {open &&
        mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={dropdownRef}
            className="fixed z-[99999] w-[240px] rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-2xl dark:shadow-black/70 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 select-none"
            style={{
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              left: `${coords.left}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-center gap-6 py-5 px-4">
              {/* Hours */}
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={incrementHour}
                  className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <div className="w-14 h-14 rounded-xl bg-zinc-100 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex items-center justify-center">
                  <span className="text-2xl font-bold font-geist text-zinc-900 dark:text-white tabular-nums">
                    {pad2(hours)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={decrementHour}
                  className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
                  Jam
                </span>
              </div>

              {/* Separator */}
              <span className="text-2xl font-bold text-zinc-300 dark:text-zinc-600 -mt-6">:</span>

              {/* Minutes */}
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={incrementMinute}
                  className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <div className="w-14 h-14 rounded-xl bg-zinc-100 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] flex items-center justify-center">
                  <span className="text-2xl font-bold font-geist text-zinc-900 dark:text-white tabular-nums">
                    {pad2(minutes)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={decrementMinute}
                  className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
                  Menit
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-3 py-2 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121215]">
              <button
                type="button"
                onClick={setNow}
                className="text-[10px] font-medium text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer"
              >
                Sekarang
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[10px] font-medium text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 px-2 py-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>,
          document.body
        )}

      {error ? (
        <p className="text-[11px] text-rose-500 font-medium font-sans">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] font-sans">{helperText}</p>
      ) : null}
    </div>
  );
}

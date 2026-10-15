"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";

// ─── Helpers ───────────────────────────────────────────────────────

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function formatDate(date: Date | null, format: "display" | "value" = "display") {
  if (!date) return "";
  if (format === "value") {
    // YYYY-MM-DD
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  // Display: "12 Okt 2025"
  return `${date.getDate()} ${MONTHS_ID[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
}

function parseISO(str: string): Date | null {
  if (!str) return null;
  const d = new Date(str + "T00:00:00");
  return isNaN(d.getTime()) ? null : d;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isToday(d: Date): boolean {
  return isSameDay(d, new Date());
}

type ViewMode = "day" | "month" | "year";

// ─── Component ─────────────────────────────────────────────────────

export interface DatePickerProps {
  /** ISO date string (YYYY-MM-DD) or empty */
  value?: string;
  /** Callback with ISO date string */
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
  /** Minimum selectable date (ISO) */
  min?: string;
  /** Maximum selectable date (ISO) */
  max?: string;
  /** Additional class on the root */
  className?: string;
  /** Input name for form data */
  name?: string;
}

export function DatePicker({
  value = "",
  onChange,
  label,
  error,
  helperText,
  leftIcon,
  placeholder = "Pilih tanggal...",
  required,
  disabled,
  min,
  max,
  className,
  name,
}: DatePickerProps) {
  const selected = parseISO(value);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [viewYear, setViewYear] = useState(
    selected?.getFullYear() ?? new Date().getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    selected?.getMonth() ?? new Date().getMonth()
  );
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [yearDecadeStart, setYearDecadeStart] = useState(() =>
    Math.floor((selected?.getFullYear() ?? new Date().getFullYear()) / 12) * 12
  );

  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
  }>({ left: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync view when selected date changes externally
  useEffect(() => {
    if (selected) {
      setViewYear(selected.getFullYear());
      setViewMonth(selected.getMonth());
      setYearDecadeStart(Math.floor(selected.getFullYear() / 12) * 12);
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  // Calculate position relative to viewport using trigger element
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const dropdownWidth = 320;
    const dropdownHeight = 360;

    let left = rect.left;
    if (typeof window !== "undefined") {
      if (window.innerWidth < 340) {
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

  // Toggle dropdown with immediate synchronous measurement
  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      updatePosition();
      setViewMode("day");
      setOpen(true);
    } else {
      setOpen(false);
      setViewMode("day");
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
        calendarRef.current &&
        !calendarRef.current.contains(target)
      ) {
        setOpen(false);
        setViewMode("day");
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
        setViewMode("day");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Keep dropdown anchored during scroll or resize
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

  const minDate = parseISO(min ?? "");
  const maxDate = parseISO(max ?? "");

  const isDisabledDate = useCallback(
    (d: Date) => {
      if (minDate && d < new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate()))
        return true;
      if (maxDate && d > new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate()))
        return true;
      return false;
    },
    [min, max] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const selectDate = (day: number) => {
    const d = new Date(viewYear, viewMonth, day);
    if (isDisabledDate(d)) return;
    onChange?.(formatDate(d, "value"));
    setOpen(false);
    setViewMode("day");
  };

  const clearDate = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.("");
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => {
        const next = y - 1;
        setYearDecadeStart(Math.floor(next / 12) * 12);
        return next;
      });
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => {
        const next = y + 1;
        setYearDecadeStart(Math.floor(next / 12) * 12);
        return next;
      });
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setYearDecadeStart(Math.floor(today.getFullYear() / 12) * 12);
    setViewMode("day");
  };

  // Calendar grid
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const prevMonthDays = getDaysInMonth(
    viewMonth === 0 ? viewYear - 1 : viewYear,
    viewMonth === 0 ? 11 : viewMonth - 1
  );

  // Build calendar cells
  const cells: Array<{ day: number; current: boolean; date: Date }> = [];

  // Leading days from previous month
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const m = viewMonth === 0 ? 11 : viewMonth - 1;
    const y = viewMonth === 0 ? viewYear - 1 : viewYear;
    cells.push({ day: d, current: false, date: new Date(y, m, d) });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true, date: new Date(viewYear, viewMonth, d) });
  }

  // Trailing days
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const m = viewMonth === 11 ? 0 : viewMonth + 1;
    const y = viewMonth === 11 ? viewYear + 1 : viewYear;
    cells.push({ day: d, current: false, date: new Date(y, m, d) });
  }

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {label && (
        <label className="font-semibold text-zinc-700 dark:text-[#ddc0c0] uppercase tracking-wider text-[11px] font-sans">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Hidden input for form compatibility */}
      {name && <input type="hidden" name={name} value={value} />}

      {/* Trigger Input */}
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
        {/* Left icon addon */}
        <div
          className={cn(
            "h-10 flex items-center justify-center text-zinc-500 dark:text-[#a1a1aa] shrink-0 select-none transition-colors",
            "px-3 bg-zinc-100/80 dark:bg-[#16161a] border-r border-zinc-200 dark:border-[#27272a]",
            open && "text-[#800020] dark:text-[#ffb2b6]"
          )}
        >
          {leftIcon ?? <Calendar className="w-4 h-4" />}
        </div>

        {/* Value display */}
        <span
          className={cn(
            "flex-1 h-10 flex items-center px-3 text-xs font-sans transition-all",
            selected
              ? "text-zinc-900 dark:text-white"
              : "text-zinc-400 dark:text-[#574142]"
          )}
        >
          {selected ? formatDate(selected) : placeholder}
        </span>

        {/* Clear button */}
        {selected && !disabled && (
          <div
            role="button"
            tabIndex={-1}
            onClick={clearDate}
            className="pr-3 pl-1 flex items-center justify-center text-zinc-400 hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </div>
        )}
      </button>

      {/* Calendar Portal Dropdown (Renders in document.body to avoid transform/overflow clipping) */}
      {open &&
        mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={calendarRef}
            className="fixed z-[99999] w-[320px] rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-2xl dark:shadow-black/70 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 select-none"
            style={{
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              left: `${coords.left}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ─── DAY VIEW ──────────────────────────────────────────────── */}
            {viewMode === "day" && (
              <>
                {/* Header with separate interactive Month & Year triggers */}
                <div className="flex items-center justify-between px-3 py-2.5 border-b border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#141417]">
                  <button
                    type="button"
                    onClick={prevMonth}
                    className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    title="Bulan sebelumnya"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {/* Inner Month Trigger Button */}
                    <button
                      type="button"
                      onClick={() => setViewMode("month")}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors cursor-pointer border border-transparent hover:border-zinc-200 dark:hover:border-[#27272a]"
                      title="Pilih Bulan"
                    >
                      <span>{MONTHS_ID[viewMonth]}</span>
                      <ChevronDown className="w-3 h-3 text-zinc-400" />
                    </button>

                    {/* Inner Year Trigger Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setYearDecadeStart(Math.floor(viewYear / 12) * 12);
                        setViewMode("year");
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors cursor-pointer border border-transparent hover:border-zinc-200 dark:hover:border-[#27272a]"
                      title="Pilih Tahun"
                    >
                      <span>{viewYear}</span>
                      <ChevronDown className="w-3 h-3 text-zinc-400" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={nextMonth}
                    className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    title="Bulan berikutnya"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Day headers */}
                <div className="grid grid-cols-7 px-3 pt-2.5 pb-1.5">
                  {DAYS_SHORT.map((day) => (
                    <div
                      key={day}
                      className="text-center text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Day cells */}
                <div className="grid grid-cols-7 gap-0.5 px-2.5 pb-2.5">
                  {cells.map((cell, i) => {
                    const isSelected = selected && isSameDay(cell.date, selected);
                    const isTodayCell = isToday(cell.date);
                    const isDisabled = !cell.current || isDisabledDate(cell.date);

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => cell.current && selectDate(cell.day)}
                        disabled={isDisabled}
                        className={cn(
                          "w-9 h-9 mx-auto rounded-lg text-xs font-medium transition-all relative flex items-center justify-center",
                          !cell.current &&
                            "text-zinc-300 dark:text-zinc-700 cursor-default",
                          cell.current &&
                            !isSelected &&
                            !isTodayCell &&
                            "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer",
                          cell.current &&
                            isTodayCell &&
                            !isSelected &&
                            "text-[#800020] dark:text-[#ffb2b6] font-bold ring-1 ring-[#800020]/30 dark:ring-[#ffb2b6]/30",
                          isSelected &&
                            "bg-[#800020] text-white font-bold shadow-md shadow-[#800020]/25 hover:bg-[#660019]",
                          isDisabled &&
                            cell.current &&
                            "opacity-30 cursor-not-allowed hover:bg-transparent"
                        )}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-3 py-2 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121215]">
                  <button
                    type="button"
                    onClick={goToday}
                    className="text-[10px] font-medium text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer"
                  >
                    Hari Ini
                  </button>
                  {selected && (
                    <span className="text-[10px] text-zinc-400 font-sans">
                      {formatDate(selected)}
                    </span>
                  )}
                </div>
              </>
            )}

            {/* ─── INNER MONTH SELECTOR ───────────────────────────────────── */}
            {viewMode === "month" && (
              <div className="flex flex-col">
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#141417]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                      Pilih Bulan
                    </span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold font-mono">
                      {viewYear}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewMode("day")}
                    className="text-[11px] text-[#800020] dark:text-[#ffb2b6] font-medium hover:underline cursor-pointer"
                  >
                    Kembali
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3">
                  {MONTHS_ID.map((month, idx) => {
                    const isCurrent = idx === viewMonth;
                    const isSelectedMonth =
                      selected &&
                      selected.getFullYear() === viewYear &&
                      selected.getMonth() === idx;

                    return (
                      <button
                        key={month}
                        type="button"
                        onClick={() => {
                          setViewMonth(idx);
                          setViewMode("day");
                        }}
                        className={cn(
                          "py-2.5 px-1 rounded-xl text-xs transition-all cursor-pointer text-center flex flex-col items-center justify-center gap-0.5",
                          isCurrent
                            ? "bg-[#800020] text-white shadow-sm font-bold"
                            : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white border border-zinc-200/60 dark:border-[#27272a]/60",
                          isSelectedMonth && !isCurrent && "ring-1 ring-[#800020] text-[#800020] dark:text-[#ffb2b6] font-bold"
                        )}
                      >
                        <span className="font-bold text-xs">{month.slice(0, 3)}</span>
                        <span className="text-[9px] opacity-75 font-normal truncate max-w-[80px]">
                          {month}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="px-3 py-2 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121215] flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400">
                    Klik bulan untuk beralih langsung
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMonth(new Date().getMonth());
                      setViewMode("day");
                    }}
                    className="text-[10px] font-medium text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer"
                  >
                    Bulan Ini
                  </button>
                </div>
              </div>
            )}

            {/* ─── INNER YEAR SELECTOR ────────────────────────────────────── */}
            {viewMode === "year" && (
              <div className="flex flex-col">
                {/* Decade Navigator Header */}
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#141417]">
                  <button
                    type="button"
                    onClick={() => setYearDecadeStart((y) => y - 12)}
                    className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    title="12 Tahun Sebelumnya"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 font-mono">
                      {yearDecadeStart} – {yearDecadeStart + 11}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setYearDecadeStart((y) => y + 12)}
                    className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    title="12 Tahun Berikutnya"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* 12-Year Grid */}
                <div className="grid grid-cols-3 gap-2 p-3">
                  {Array.from({ length: 12 }, (_, i) => yearDecadeStart + i).map((year) => {
                    const isCurrent = year === viewYear;
                    const isThisYear = year === new Date().getFullYear();
                    const isSelectedYear = selected && selected.getFullYear() === year;

                    return (
                      <button
                        key={year}
                        type="button"
                        onClick={() => {
                          setViewYear(year);
                          setViewMode("day");
                        }}
                        className={cn(
                          "py-2.5 px-2 rounded-xl text-xs transition-all cursor-pointer text-center flex flex-col items-center justify-center gap-0.5",
                          isCurrent
                            ? "bg-[#800020] text-white shadow-sm font-bold"
                            : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white border border-zinc-200/60 dark:border-[#27272a]/60",
                          isSelectedYear && !isCurrent && "ring-1 ring-[#800020] text-[#800020] dark:text-[#ffb2b6] font-bold"
                        )}
                      >
                        <span className="font-bold font-mono">{year}</span>
                        {isThisYear && (
                          <span
                            className={cn(
                              "text-[9px] font-normal",
                              isCurrent ? "text-zinc-200" : "text-[#800020] dark:text-[#ffb2b6] font-medium"
                            )}
                          >
                            Tahun Ini
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Decades Shortcuts */}
                <div className="px-3 py-2 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121215] flex items-center justify-between gap-1 flex-wrap">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const curYear = new Date().getFullYear();
                        setYearDecadeStart(Math.floor(curYear / 12) * 12);
                        setViewYear(curYear);
                        setViewMode("day");
                      }}
                      className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-[10px] font-medium cursor-pointer transition-colors"
                    >
                      Sekarang
                    </button>
                    <button
                      type="button"
                      onClick={() => setYearDecadeStart(2020)}
                      className={cn(
                        "px-1.5 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors",
                        yearDecadeStart === 2020
                          ? "bg-[#800020]/15 text-[#800020] dark:text-[#ffb2b6] font-bold"
                          : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300"
                      )}
                    >
                      2020-an
                    </button>
                    <button
                      type="button"
                      onClick={() => setYearDecadeStart(2010)}
                      className={cn(
                        "px-1.5 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors",
                        yearDecadeStart === 2010
                          ? "bg-[#800020]/15 text-[#800020] dark:text-[#ffb2b6] font-bold"
                          : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300"
                      )}
                    >
                      2010-an
                    </button>
                    <button
                      type="button"
                      onClick={() => setYearDecadeStart(2000)}
                      className={cn(
                        "px-1.5 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors",
                        yearDecadeStart === 2000
                          ? "bg-[#800020]/15 text-[#800020] dark:text-[#ffb2b6] font-bold"
                          : "bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300"
                      )}
                    >
                      2000-an
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setViewMode("day")}
                    className="text-[10px] text-[#800020] dark:text-[#ffb2b6] font-medium hover:underline cursor-pointer"
                  >
                    Kembali
                  </button>
                </div>
              </div>
            )}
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

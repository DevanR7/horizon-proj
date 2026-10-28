"use client";

import React, { useState, useRef, useEffect, useCallback, useId } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Layers,
  CalendarDays,
  Sparkles,
  Check,
} from "lucide-react";

// ─── Indonesian Date Constants ──────────────────────────────────────

export const MONTHS_ID = [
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

export const MONTHS_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agt",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export const DAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

// ─── Helpers ────────────────────────────────────────────────────────

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/**
 * Parses any incoming date string (ISO YYYY-MM-DD, ISO YYYY-MM, DD/MM/YYYY, MM/YYYY, or Date)
 * into a local Date object and determines if it represents month-and-year only.
 */
export function parseDateValue(
  val?: string | null,
  mode?: "both" | "date" | "month-year"
): {
  date: Date | null;
  isMonthOnly: boolean;
} {
  if (!val || typeof val !== "string" || !val.trim()) {
    return { date: null, isMonthOnly: mode === "month-year" };
  }
  const clean = val.trim();

  // If component is in month-year mode, it is always Month-Only!
  if (mode === "month-year") {
    const d = new Date(clean);
    if (!isNaN(d.getTime())) {
      return { date: d, isMonthOnly: true };
    }
    if (/^\d{4}-\d{2}/.test(clean)) {
      const [y, m] = clean.split("-").map(Number);
      return { date: new Date(y, m - 1, 1), isMonthOnly: true };
    }
  }

  // Check if string contains Month-Only sentinel (seconds === 1)
  if (clean.includes("T")) {
    const d = new Date(clean);
    if (!isNaN(d.getTime()) && d.getUTCSeconds() === 1) {
      return { date: d, isMonthOnly: true };
    }
  }

  // 1. Format YYYY-MM (Month & Year only)
  if (/^\d{4}-\d{2}$/.test(clean)) {
    const [y, m] = clean.split("-").map(Number);
    if (m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      return { date: new Date(y, m - 1, 1), isMonthOnly: true };
    }
  }

  // 2. Format YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(clean)) {
    const parts = clean.split("T")[0].split("-").map(Number);
    const y = parts[0];
    const m = parts[1];
    const d = parts[2];
    if (m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      const maxDays = getDaysInMonth(y, m - 1);
      const safeD = Math.min(Math.max(1, d), maxDays);
      return { date: new Date(y, m - 1, safeD), isMonthOnly: false };
    }
  }

  // 3. Format DD/MM/YYYY or DD-MM-YYYY
  const ddmmyyyyMatch = clean.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (ddmmyyyyMatch) {
    const d = parseInt(ddmmyyyyMatch[1], 10);
    const m = parseInt(ddmmyyyyMatch[2], 10);
    const y = parseInt(ddmmyyyyMatch[3], 10);
    if (m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      const maxDays = getDaysInMonth(y, m - 1);
      if (d >= 1 && d <= maxDays) {
        return { date: new Date(y, m - 1, d), isMonthOnly: false };
      }
    }
  }

  // 4. Format MM/YYYY or MM-YYYY
  const mmyyyyMatch = clean.match(/^(\d{1,2})[\/\-\.](\d{4})$/);
  if (mmyyyyMatch) {
    const m = parseInt(mmyyyyMatch[1], 10);
    const y = parseInt(mmyyyyMatch[2], 10);
    if (m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      return { date: new Date(y, m - 1, 1), isMonthOnly: true };
    }
  }

  // Fallback Date constructor
  const parsed = new Date(clean);
  if (!isNaN(parsed.getTime())) {
    return { date: parsed, isMonthOnly: mode === "month-year" };
  }

  return { date: null, isMonthOnly: mode === "month-year" };
}

/** Format date into converted Indonesian human-readable string */
export function formatConvertedText(date: Date | null, isMonthOnly: boolean): string {
  if (!date) return "";
  const y = date.getFullYear();
  const m = MONTHS_ID[date.getMonth()];
  if (isMonthOnly) {
    return `${m} ${y}`; // e.g. "Oktober 2026"
  }
  const d = date.getDate();
  return `${d} ${m} ${y}`; // e.g. "10 Oktober 2026"
}

/** Format date into standard Indonesian numeric string (DD/MM/YYYY or MM/YYYY) */
export function formatNumericText(date: Date | null, isMonthOnly: boolean): string {
  if (!date) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  if (isMonthOnly) {
    return `${m}/${y}`; // e.g. "10/2026"
  }
  const d = String(date.getDate()).padStart(2, "0");
  return `${d}/${m}/${y}`; // e.g. "10/10/2026"
}

/** Format date into ISO string for form input value (YYYY-MM-DD or YYYY-MM) */
export function formatISOValue(date: Date | null, isMonthOnly: boolean): string {
  if (!date) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  if (isMonthOnly) {
    return `${y}-${m}`; // e.g. "2026-10"
  }
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`; // e.g. "2026-10-10"
}

/** Backwards compatibility helper */
export function formatDate(
  date: Date | null,
  format: "display" | "value" = "display",
  isMonthOnly = false
): string {
  if (!date) return "";
  if (format === "value") {
    return formatISOValue(date, isMonthOnly);
  }
  return formatConvertedText(date, isMonthOnly);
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
type CalendarTab = "full" | "month-year";

// ─── Component Props ────────────────────────────────────────────────

export interface DatePickerProps {
  /** Optional custom element ID for focus / scrolling */
  id?: string;
  /** ISO date string (YYYY-MM-DD or YYYY-MM) or empty */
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
  /**
   * Mode:
   * - "both": Allows user to toggle between full date (DD/MM/YYYY) and month-year (MM/YYYY)
   * - "date": Full date only (DD/MM/YYYY)
   * - "month-year": Month and year only (MM/YYYY)
   */
  mode?: "both" | "date" | "month-year";
  /** Whether to auto-convert DD/MM/YYYY to Indonesian text (e.g. "10 Oktober 2026") on blur */
  autoConvert?: boolean;
  /** Allow admin to toggle between Converted Text and Standard Numeric DD/MM/YYYY */
  allowToggleConvert?: boolean;
  /** Callback when convert toggle is changed */
  onConvertToggle?: (converted: boolean) => void;
}

// ─── Main DatePicker Component ──────────────────────────────────────

export function DatePicker({
  id,
  value = "",
  onChange,
  label,
  error,
  helperText,
  leftIcon,
  placeholder,
  required,
  disabled,
  min,
  max,
  className,
  name,
  mode = "both",
  autoConvert = true,
  allowToggleConvert = true,
  onConvertToggle,
}: DatePickerProps) {
  const componentId = useId();
  const activeId = id || componentId;

  // Parse external value
  const { date: parsedDate, isMonthOnly: initialIsMonthOnly } = parseDateValue(value, mode);

  // States
  const [selectedDate, setSelectedDate] = useState<Date | null>(parsedDate);
  const [isMonthOnly, setIsMonthOnly] = useState<boolean>(
    mode === "month-year" ? true : mode === "date" ? false : initialIsMonthOnly
  );
  const [isConverted, setIsConverted] = useState<boolean>(autoConvert);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [textInput, setTextInput] = useState<string>("");

  // Dropdown open & portal positioning
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [calendarTab, setCalendarTab] = useState<CalendarTab>(
    mode === "month-year" ? "month-year" : initialIsMonthOnly ? "month-year" : "full"
  );
  const [viewYear, setViewYear] = useState(
    parsedDate?.getFullYear() ?? new Date().getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    parsedDate?.getMonth() ?? new Date().getMonth()
  );
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [yearDecadeStart, setYearDecadeStart] = useState(() =>
    Math.floor((parsedDate?.getFullYear() ?? new Date().getFullYear()) / 12) * 12
  );

  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    width?: number;
  }>({ left: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Ensure client-side portal mounting
  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync state when external value changes
  useEffect(() => {
    const { date, isMonthOnly: valIsMonthOnly } = parseDateValue(value, mode);
    setSelectedDate(date);

    const targetMonthOnly =
      mode === "month-year" ? true : mode === "date" ? false : valIsMonthOnly;
    setIsMonthOnly(targetMonthOnly);

    if (date) {
      setViewYear(date.getFullYear());
      setViewMonth(date.getMonth());
      setYearDecadeStart(Math.floor(date.getFullYear() / 12) * 12);
      if (mode === "both") {
        setCalendarTab(targetMonthOnly ? "month-year" : "full");
      }
    }

    // Update text input display when not actively focused
    if (!isFocused) {
      if (!date) {
        setTextInput("");
      } else {
        setTextInput(
          isConverted
            ? formatConvertedText(date, targetMonthOnly)
            : formatNumericText(date, targetMonthOnly)
        );
      }
    }
  }, [value, isConverted, isFocused, mode]);

  // Keep dropdown anchored during scroll or resize
  const updatePosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const dropdownWidth = 340;
    const dropdownHeight = 390;

    let left = rect.left;
    if (typeof window !== "undefined") {
      if (window.innerWidth < 360) {
        left = 8;
      } else if (left + dropdownWidth > window.innerWidth - 12) {
        left = Math.max(12, rect.right - dropdownWidth);
      }
      if (left < 12) left = 12;

      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      let top: number | undefined;
      let bottom: number | undefined;

      if (spaceBelow < dropdownHeight && spaceAbove > dropdownHeight) {
        bottom = window.innerHeight - rect.top + 6;
      } else {
        top = rect.bottom + 6;
      }

      setCoords({ top, bottom, left, width: Math.max(rect.width, 320) });
    }
  }, []);

  const openDropdown = () => {
    if (disabled) return;
    updatePosition();
    setViewMode("day");
    setOpen(true);
  };

  const closeDropdown = () => {
    setOpen(false);
    setViewMode("day");
  };

  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      openDropdown();
    } else {
      closeDropdown();
    }
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        calendarRef.current &&
        !calendarRef.current.contains(target)
      ) {
        closeDropdown();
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
        closeDropdown();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Keep dropdown anchored
  useEffect(() => {
    if (!open) return;
    updatePosition();
    const handleScrollOrResize = () => updatePosition();
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, updatePosition]);

  // Min / Max constraints
  const minDateObj = parseDateValue(min ?? "").date;
  const maxDateObj = parseDateValue(max ?? "").date;

  const isDisabledDate = useCallback(
    (d: Date) => {
      if (minDateObj && d < new Date(minDateObj.getFullYear(), minDateObj.getMonth(), minDateObj.getDate()))
        return true;
      if (maxDateObj && d > new Date(maxDateObj.getFullYear(), maxDateObj.getMonth(), maxDateObj.getDate()))
        return true;
      return false;
    },
    [minDateObj, maxDateObj]
  );

  // ─── Date Selection Handlers ──────────────────────────────────────

  const handleSelectFullDate = (day: number) => {
    const d = new Date(viewYear, viewMonth, day);
    if (isDisabledDate(d)) return;

    setSelectedDate(d);
    setIsMonthOnly(false);
    const iso = formatISOValue(d, false);
    onChange?.(iso);

    setTextInput(
      isConverted ? formatConvertedText(d, false) : formatNumericText(d, false)
    );
    closeDropdown();
  };

  const handleSelectMonthYear = (monthIdx: number, year: number) => {
    const d = new Date(year, monthIdx, 1);
    setSelectedDate(d);
    setIsMonthOnly(true);
    setViewYear(year);
    setViewMonth(monthIdx);

    const iso = formatISOValue(d, true);
    onChange?.(iso);

    setTextInput(
      isConverted ? formatConvertedText(d, true) : formatNumericText(d, true)
    );
    closeDropdown();
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedDate(null);
    setTextInput("");
    onChange?.("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  // ─── Manual Input Typing & Formatting ─────────────────────────────

  const handleFocus = () => {
    setIsFocused(true);
    // When focusing, show standard editable numeric DD/MM/YYYY or MM/YYYY
    if (selectedDate) {
      setTextInput(formatNumericText(selectedDate, isMonthOnly));
      // Auto-select text after state render
      setTimeout(() => {
        inputRef.current?.select();
      }, 20);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;

    // Allow user to clear completely
    if (!rawVal.trim()) {
      setTextInput("");
      setSelectedDate(null);
      onChange?.("");
      return;
    }

    // Mask / clean input: only allow digits and slashes/dashes
    const sanitized = rawVal.replace(/[^\d/\-.]/g, "").replace(/[\-.]/g, "/");

    // Smart slash insertion when typing pure numbers
    let formatted = sanitized;
    const digitsOnly = sanitized.replace(/\D/g, "");

    // If user is typing digits without slash
    if (!sanitized.includes("/") && digitsOnly.length > 2) {
      if (digitsOnly.length <= 4) {
        formatted = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2)}`;
      } else if (digitsOnly.length <= 6) {
        // e.g. 102026 -> 10/2026 (MM/YYYY)
        formatted = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2)}`;
      } else {
        // e.g. 10102026 -> 10/10/2026 (DD/MM/YYYY)
        formatted = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/${digitsOnly.slice(4, 8)}`;
      }
    } else if (sanitized.includes("/")) {
      const parts = sanitized.split("/");
      if (parts.length === 2) {
        // MM/YYYY or DD/MM partial
        formatted = `${parts[0].slice(0, 2)}/${parts[1].slice(0, 4)}`;
      } else if (parts.length >= 3) {
        // DD/MM/YYYY
        formatted = `${parts[0].slice(0, 2)}/${parts[1].slice(0, 2)}/${parts[2].slice(0, 4)}`;
      }
    }

    setTextInput(formatted);

    // Live validation check for 10-char DD/MM/YYYY
    if (formatted.length === 10) {
      const ddmmyyyy = formatted.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (ddmmyyyy) {
        const d = parseInt(ddmmyyyy[1], 10);
        const m = parseInt(ddmmyyyy[2], 10);
        const y = parseInt(ddmmyyyy[3], 10);
        if (m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
          const maxD = getDaysInMonth(y, m - 1);
          if (d >= 1 && d <= maxD) {
            const dateObj = new Date(y, m - 1, d);
            setSelectedDate(dateObj);
            setIsMonthOnly(false);
            setViewYear(y);
            setViewMonth(m - 1);
            setYearDecadeStart(Math.floor(y / 12) * 12);
            onChange?.(formatISOValue(dateObj, false));
          }
        }
      }
    }

    // Live validation check for 7-char MM/YYYY
    if (formatted.length === 7) {
      const mmyyyy = formatted.match(/^(\d{2})\/(\d{4})$/);
      if (mmyyyy) {
        const m = parseInt(mmyyyy[1], 10);
        const y = parseInt(mmyyyy[2], 10);
        if (m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
          const dateObj = new Date(y, m - 1, 1);
          setSelectedDate(dateObj);
          setIsMonthOnly(true);
          setViewYear(y);
          setViewMonth(m - 1);
          setYearDecadeStart(Math.floor(y / 12) * 12);
          onChange?.(formatISOValue(dateObj, true));
        }
      }
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = parseDateValue(textInput, mode);

    if (parsed.date) {
      setSelectedDate(parsed.date);
      setIsMonthOnly(parsed.isMonthOnly);
      const iso = formatISOValue(parsed.date, parsed.isMonthOnly);
      onChange?.(iso);

      setTextInput(
        isConverted
          ? formatConvertedText(parsed.date, parsed.isMonthOnly)
          : formatNumericText(parsed.date, parsed.isMonthOnly)
      );
    } else if (textInput.trim() === "") {
      setSelectedDate(null);
      setTextInput("");
      onChange?.("");
    } else {
      // Revert to previously selected valid date or clear
      if (selectedDate) {
        setTextInput(
          isConverted
            ? formatConvertedText(selectedDate, isMonthOnly)
            : formatNumericText(selectedDate, isMonthOnly)
        );
      } else {
        setTextInput("");
        onChange?.("");
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      inputRef.current?.blur();
      closeDropdown();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      openDropdown();
    }
  };

  // ─── Toggle Auto Convert / Non-Convert ────────────────────────────

  const handleToggleConvert = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const nextState = !isConverted;
    setIsConverted(nextState);
    onConvertToggle?.(nextState);

    if (selectedDate) {
      setTextInput(
        nextState
          ? formatConvertedText(selectedDate, isMonthOnly)
          : formatNumericText(selectedDate, isMonthOnly)
      );
    }
  };

  // ─── Calendar Navigation ──────────────────────────────────────────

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
    setSelectedDate(today);
    setIsMonthOnly(false);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setYearDecadeStart(Math.floor(today.getFullYear() / 12) * 12);
    onChange?.(formatISOValue(today, false));
    setTextInput(
      isConverted ? formatConvertedText(today, false) : formatNumericText(today, false)
    );
    closeDropdown();
  };

  const goThisMonth = () => {
    const today = new Date();
    const d = new Date(today.getFullYear(), today.getMonth(), 1);
    setSelectedDate(d);
    setIsMonthOnly(true);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setYearDecadeStart(Math.floor(today.getFullYear() / 12) * 12);
    onChange?.(formatISOValue(d, true));
    setTextInput(
      isConverted ? formatConvertedText(d, true) : formatNumericText(d, true)
    );
    closeDropdown();
  };

  // Calendar cells generation
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const prevMonthDays = getDaysInMonth(
    viewMonth === 0 ? viewYear - 1 : viewYear,
    viewMonth === 0 ? 11 : viewMonth - 1
  );

  const cells: Array<{ day: number; current: boolean; date: Date }> = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const m = viewMonth === 0 ? 11 : viewMonth - 1;
    const y = viewMonth === 0 ? viewYear - 1 : viewYear;
    cells.push({ day: d, current: false, date: new Date(y, m, d) });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true, date: new Date(viewYear, viewMonth, d) });
  }
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const m = viewMonth === 11 ? 0 : viewMonth + 1;
    const y = viewMonth === 11 ? viewYear + 1 : viewYear;
    cells.push({ day: d, current: false, date: new Date(y, m, d) });
  }

  // Dynamic default placeholder
  const activePlaceholder =
    placeholder ||
    (mode === "month-year"
      ? "MM/YYYY (cth: 10/2026)"
      : mode === "date"
      ? "DD/MM/YYYY (cth: 10/10/2026)"
      : "DD/MM/YYYY atau MM/YYYY (cth: 10/10/2026)");

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={activeId}
            className="font-semibold text-zinc-700 dark:text-[#ddc0c0] uppercase tracking-wider text-[11px] font-sans"
          >
            {label} {required && <span className="text-rose-500">*</span>}
          </label>

          {/* Active precision badge indicator */}
          {selectedDate && (
            <span className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500 font-mono">
              {isMonthOnly ? "Bulan & Tahun" : "Tanggal Lengkap"}
            </span>
          )}
        </div>
      )}

      {/* Hidden input for form data compatibility */}
      {name && <input type="hidden" name={name} value={value} />}

      {/* Input container */}
      <div
        ref={containerRef}
        className={cn(
          "group relative flex items-center w-full rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] transition-all overflow-hidden",
          open && "border-[#800020] ring-1 ring-[#800020]",
          error && "border-rose-500 ring-1 ring-rose-500",
          disabled && "opacity-50 bg-zinc-100 dark:bg-zinc-900 pointer-events-none cursor-not-allowed"
        )}
      >
        {/* Left icon trigger button */}
        <button
          type="button"
          onClick={toggleOpen}
          disabled={disabled}
          title="Buka kalender pemilih tanggal"
          className={cn(
            "h-10 flex items-center justify-center text-zinc-500 dark:text-[#a1a1aa] shrink-0 select-none transition-colors cursor-pointer",
            "px-3 bg-zinc-100/80 dark:bg-[#16161a] border-r border-zinc-200 dark:border-[#27272a] hover:bg-zinc-200/70 dark:hover:bg-[#202026]",
            open && "text-[#800020] dark:text-[#ffb2b6] bg-[#800020]/10 dark:bg-[#800020]/20"
          )}
        >
          {leftIcon ?? <Calendar className="w-4 h-4" />}
        </button>

        {/* Editable manual input */}
        <input
          ref={inputRef}
          id={activeId}
          type="text"
          value={textInput}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={activePlaceholder}
          autoComplete="off"
          spellCheck="false"
          className={cn(
            "flex-1 h-10 px-3 text-xs font-sans bg-transparent outline-none transition-all",
            "text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-[#574142]"
          )}
        />

        {/* Right side controls: Auto-convert toggle pill + clear button + dropdown indicator */}
        <div className="flex items-center gap-1 pr-2.5 shrink-0">
          {/* Quick Auto-Convert / Non-Convert Mode Toggle */}
          {allowToggleConvert && (
            <button
              type="button"
              onClick={handleToggleConvert}
              title={
                isConverted
                  ? "Mode Konversi Teks Aktif (cth: 10 Oktober 2026). Klik untuk Format Angka (10/10/2026)."
                  : "Mode Format Angka Aktif (cth: 10/10/2026). Klik untuk Konversi Teks Otomatis (10 Oktober 2026)."
              }
              className={cn(
                "h-6 px-1.5 rounded-md text-[10px] font-bold tracking-tight transition-all flex items-center gap-1 cursor-pointer select-none",
                isConverted
                  ? "bg-[#800020]/10 dark:bg-[#800020]/25 text-[#800020] dark:text-[#ffb2b6] border border-[#800020]/25 hover:bg-[#800020]/20"
                  : "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-300/50 dark:border-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-700"
              )}
            >
              <Sparkles className="w-2.5 h-2.5" />
              <span>{isConverted ? "Teks" : "123"}</span>
            </button>
          )}

          {/* Clear button */}
          {selectedDate && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              title="Hapus tanggal"
              className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Dropdown open chevron */}
          <button
            type="button"
            onClick={toggleOpen}
            disabled={disabled}
            className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            title="Buka dropdown kalender"
          >
            <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", open && "rotate-180")} />
          </button>
        </div>
      </div>

      {/* Calendar Portal Dropdown */}
      {open &&
        mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={calendarRef}
            className="fixed z-[99999] w-[340px] rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-2xl dark:shadow-black/70 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 select-none"
            style={{
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              left: `${coords.left}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ─── MODE TAB SWITCHER: Tanggal Lengkap vs Hanya Bulan & Tahun ── */}
            {mode === "both" && (
              <div className="flex items-center p-1.5 bg-zinc-100/80 dark:bg-[#121215] border-b border-zinc-200/80 dark:border-[#27272a] gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setCalendarTab("full");
                    setViewMode("day");
                  }}
                  className={cn(
                    "flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                    calendarTab === "full"
                      ? "bg-white dark:bg-[#202024] text-[#800020] dark:text-[#ffb2b6] shadow-xs border border-zinc-200/80 dark:border-zinc-700"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                  )}
                >
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>Tanggal Lengkap</span>
                  <span className="text-[9px] opacity-70 font-mono font-normal">(DD/MM/YYYY)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCalendarTab("month-year");
                    setViewMode("day");
                  }}
                  className={cn(
                    "flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer",
                    calendarTab === "month-year"
                      ? "bg-white dark:bg-[#202024] text-sky-600 dark:text-sky-400 shadow-xs border border-zinc-200/80 dark:border-zinc-700"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                  )}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Bulan & Tahun</span>
                  <span className="text-[9px] opacity-70 font-mono font-normal">(MM/YYYY)</span>
                </button>
              </div>
            )}

            {/* ─── TAB 1: TANGGAL LENGKAP (DD/MM/YYYY) ────────────────────── */}
            {calendarTab === "full" && (
              <>
                {viewMode === "day" && (
                  <>
                    {/* Header with Month & Year navigation */}
                    <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#141417]">
                      <button
                        type="button"
                        onClick={prevMonth}
                        className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                        title="Bulan sebelumnya"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewMode("month")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-[#800020] dark:hover:text-[#ffb2b6] transition-colors cursor-pointer border border-transparent hover:border-zinc-200 dark:hover:border-[#27272a]"
                          title="Pilih Bulan"
                        >
                          <span>{MONTHS_ID[viewMonth]}</span>
                          <ChevronDown className="w-3 h-3 text-zinc-400" />
                        </button>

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

                    {/* Day name headers */}
                    <div className="grid grid-cols-7 px-3 pt-2 pb-1">
                      {DAYS_SHORT.map((day) => (
                        <div
                          key={day}
                          className="text-center text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider"
                        >
                          {day}
                        </div>
                      ))}
                    </div>

                    {/* Day cells grid */}
                    <div className="grid grid-cols-7 gap-0.5 px-2.5 pb-2">
                      {cells.map((cell, i) => {
                        const isSelected =
                          selectedDate &&
                          !isMonthOnly &&
                          isSameDay(cell.date, selectedDate);
                        const isTodayCell = isToday(cell.date);
                        const isDisabled = !cell.current || isDisabledDate(cell.date);

                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => cell.current && handleSelectFullDate(cell.day)}
                            disabled={isDisabled}
                            className={cn(
                              "w-9 h-9 mx-auto rounded-lg text-xs font-medium transition-all relative flex items-center justify-center",
                              !cell.current && "text-zinc-300 dark:text-zinc-700 cursor-default",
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

                    {/* Full mode footer */}
                    <div className="flex items-center justify-between px-3 py-2 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121215]">
                      <button
                        type="button"
                        onClick={goToday}
                        className="text-[11px] font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline cursor-pointer"
                      >
                        Hari Ini
                      </button>

                      {mode === "both" && (
                        <button
                          type="button"
                          onClick={() => setCalendarTab("month-year")}
                          className="text-[10px] text-zinc-500 hover:text-sky-600 dark:hover:text-sky-400 hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <Layers className="w-3 h-3" />
                          <span>Hanya Bulan & Tahun?</span>
                        </button>
                      )}
                    </div>
                  </>
                )}

                {/* Inner Month Selector (Full date mode) */}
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
                                : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-[#27272a]/60"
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
                  </div>
                )}

                {/* Inner Year Selector */}
                {viewMode === "year" && (
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#141417]">
                      <button
                        type="button"
                        onClick={() => setYearDecadeStart((y) => y - 12)}
                        className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                        title="12 Tahun Sebelumnya"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 font-mono">
                        {yearDecadeStart} – {yearDecadeStart + 11}
                      </span>

                      <button
                        type="button"
                        onClick={() => setYearDecadeStart((y) => y + 12)}
                        className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                        title="12 Tahun Berikutnya"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-3">
                      {Array.from({ length: 12 }, (_, i) => yearDecadeStart + i).map((year) => {
                        const isCurrent = year === viewYear;
                        return (
                          <button
                            key={year}
                            type="button"
                            onClick={() => {
                              setViewYear(year);
                              setViewMode("day");
                            }}
                            className={cn(
                              "py-2.5 px-2 rounded-xl text-xs transition-all cursor-pointer text-center font-bold font-mono",
                              isCurrent
                                ? "bg-[#800020] text-white shadow-sm"
                                : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-[#27272a]/60"
                            )}
                          >
                            {year}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ─── TAB 2: BULAN & TAHUN (MM/YYYY) ────────────────────────── */}
            {calendarTab === "month-year" && (
              <div className="flex flex-col">
                {/* Year Header Navigator */}
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#141417]">
                  <button
                    type="button"
                    onClick={() => setViewYear((y) => y - 1)}
                    className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    title="Tahun Sebelumnya"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 font-mono">
                      Tahun {viewYear}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold">
                      Bulan & Tahun
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setViewYear((y) => y + 1)}
                    className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    title="Tahun Berikutnya"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* 12 Months Selection Grid */}
                <div className="grid grid-cols-3 gap-2 p-3">
                  {MONTHS_ID.map((month, idx) => {
                    const isSelected =
                      selectedDate &&
                      isMonthOnly &&
                      selectedDate.getFullYear() === viewYear &&
                      selectedDate.getMonth() === idx;

                    const isThisMonth =
                      new Date().getFullYear() === viewYear &&
                      new Date().getMonth() === idx;

                    return (
                      <button
                        key={month}
                        type="button"
                        onClick={() => handleSelectMonthYear(idx, viewYear)}
                        className={cn(
                          "py-2.5 px-2 rounded-xl text-xs transition-all cursor-pointer text-center flex flex-col items-center justify-center gap-0.5",
                          isSelected
                            ? "bg-sky-600 dark:bg-sky-500 text-white shadow-md shadow-sky-600/25 font-bold"
                            : isThisMonth
                            ? "ring-1 ring-sky-500/40 text-sky-600 dark:text-sky-400 font-bold bg-sky-50/50 dark:bg-sky-950/20 hover:bg-sky-100/60"
                            : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-[#27272a]/60 hover:text-zinc-900 dark:hover:text-white"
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

                {/* Month-Year Footer */}
                <div className="flex items-center justify-between px-3 py-2 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121215]">
                  <button
                    type="button"
                    onClick={goThisMonth}
                    className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Bulan Ini ({MONTHS_SHORT_ID[new Date().getMonth()]} {new Date().getFullYear()})
                  </button>

                  {mode === "both" && (
                    <button
                      type="button"
                      onClick={() => setCalendarTab("full")}
                      className="text-[10px] text-zinc-500 hover:text-[#800020] dark:hover:text-[#ffb2b6] hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <CalendarDays className="w-3 h-3" />
                      <span>Perlu Tanggal Lengkap?</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ─── BOTTOM CONTROLS: Auto-convert Toggle Bar ────────────────── */}
            <div className="flex items-center justify-between px-3 py-2 border-t border-zinc-100 dark:border-[#27272a] bg-zinc-50 dark:bg-[#0e0e11] text-[10px] text-zinc-500">
              <label
                onClick={handleToggleConvert}
                className="flex items-center gap-1.5 cursor-pointer select-none text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
              >
                <div
                  className={cn(
                    "w-3.5 h-3.5 rounded flex items-center justify-center border transition-all",
                    isConverted
                      ? "bg-[#800020] border-[#800020] text-white"
                      : "border-zinc-300 dark:border-zinc-600 bg-white dark:bg-[#18181b]"
                  )}
                >
                  {isConverted && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <span>Konversi Teks Otomatis (cth: 10 Oktober 2026)</span>
              </label>

              <span className="font-mono text-[9px] text-zinc-400">
                {isMonthOnly ? "MM/YYYY" : "DD/MM/YYYY"}
              </span>
            </div>
          </div>,
          document.body
        )}

      {/* Error or helper message */}
      {error ? (
        <p className="text-[11px] text-rose-500 font-medium font-sans">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-zinc-500 dark:text-[#71717a] font-sans">{helperText}</p>
      ) : null}
    </div>
  );
}

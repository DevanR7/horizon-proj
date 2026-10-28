"use client";

import React, { forwardRef, useState, useRef, useEffect } from "react";
import { GripHorizontal, Maximize2, Minimize2, X, Sparkles, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  /** Aktifkan drag handle bar terstandarisasi di bawah */
  allowDragResize?: boolean;
  /** Tinggi minimum dalam px ketika drag resize aktif (default: 80) */
  minHeight?: number;
  /** Tinggi maksimum dalam px ketika drag resize aktif (default: 650) */
  maxHeight?: number;
  /** Aktifkan tombol expand fullscreen modal */
  allowExpand?: boolean;
  /** Judul modal expand */
  expandTitle?: string;
  /** Label tombol expand */
  expandLabel?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      leftIcon,
      id,
      name,
      required,
      disabled,
      rows = 3,
      allowDragResize = false,
      minHeight = 80,
      maxHeight = 650,
      allowExpand = false,
      expandTitle,
      expandLabel = "Expand Layar Penuh",
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const inputId = id || name;
    const [currentHeight, setCurrentHeight] = useState<number | undefined>(
      allowDragResize ? Math.max(rows * 28, minHeight) : undefined
    );
    const [isDragging, setIsDragging] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);

    const startYRef = useRef(0);
    const startHeightRef = useRef(currentHeight || minHeight);

    // Mouse drag handler
    const handleMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      setIsDragging(true);
      startYRef.current = e.clientY;
      startHeightRef.current = currentHeight || minHeight;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const delta = moveEvent.clientY - startYRef.current;
        const clamped = Math.min(
          Math.max(startHeightRef.current + delta, minHeight),
          maxHeight
        );
        setCurrentHeight(clamped);
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };

      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    };

    // Touch drag handler
    const handleTouchStart = (e: React.TouchEvent) => {
      if (e.touches.length !== 1) return;
      setIsDragging(true);
      startYRef.current = e.touches[0].clientY;
      startHeightRef.current = currentHeight || minHeight;

      const handleTouchMove = (moveEvent: TouchEvent) => {
        if (moveEvent.touches.length !== 1) return;
        const delta = moveEvent.touches[0].clientY - startYRef.current;
        const clamped = Math.min(
          Math.max(startHeightRef.current + delta, minHeight),
          maxHeight
        );
        setCurrentHeight(clamped);
      };

      const handleTouchEnd = () => {
        setIsDragging(false);
        window.removeEventListener("touchmove", handleTouchMove);
        window.removeEventListener("touchend", handleTouchEnd);
      };

      window.addEventListener("touchmove", handleTouchMove);
      window.addEventListener("touchend", handleTouchEnd);
    };

    const handleDoubleClick = () => {
      setCurrentHeight(Math.max(rows * 28, minHeight));
    };

    // Close modal on Escape
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" && isExpanded) {
          setIsExpanded(false);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isExpanded]);

    // Prevent body scroll when modal expanded
    useEffect(() => {
      if (isExpanded) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
      return () => {
        document.body.style.overflow = "";
      };
    }, [isExpanded]);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {(label || allowExpand) && (
          <div className="flex items-center justify-between">
            {label ? (
              <label
                htmlFor={inputId}
                className="font-semibold text-zinc-700 dark:text-[#ddc0c0] uppercase tracking-wider text-[11px] font-sans flex items-center gap-1"
              >
                <span>{label}</span>
                {required && <span className="text-rose-500">*</span>}
              </label>
            ) : (
              <div />
            )}

            {allowExpand && (
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                className="text-[11px] text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1 font-medium transition-colors cursor-pointer select-none"
                title="Buka mode layar penuh"
              >
                <Maximize2 className="w-3 h-3" />
                <span>{expandLabel}</span>
              </button>
            )}
          </div>
        )}

        <div
          className={cn(
            "group relative flex flex-col w-full rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] transition-all overflow-hidden",
            "focus-within:border-[#800020] focus-within:ring-1 focus-within:ring-[#800020]",
            isDragging && "border-purple-500 ring-2 ring-purple-500/20 select-none",
            error && "border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500",
            disabled && "opacity-50 bg-zinc-100 dark:bg-zinc-900 pointer-events-none"
          )}
        >
          <div className="flex items-stretch w-full flex-1">
            {leftIcon && (
              <div className="px-3 pt-3 flex items-start justify-center bg-zinc-100/80 dark:bg-[#16161a] border-r border-zinc-200 dark:border-[#27272a] text-zinc-500 dark:text-[#a1a1aa] shrink-0 select-none transition-colors group-focus-within:text-[#800020] dark:group-focus-within:text-[#ffb2b6]">
                {leftIcon}
              </div>
            )}

            <textarea
              ref={ref}
              id={inputId}
              name={name}
              rows={rows}
              required={required}
              disabled={disabled}
              value={value}
              onChange={onChange}
              style={
                allowDragResize && currentHeight
                  ? { height: `${currentHeight}px`, minHeight: `${minHeight}px`, maxHeight: `${maxHeight}px` }
                  : undefined
              }
              className={cn(
                "flex-1 p-3 bg-transparent text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-[#574142] focus:outline-none transition-all font-sans leading-relaxed",
                allowDragResize ? "resize-none overflow-y-auto" : "resize-y",
                className
              )}
              {...props}
            />
          </div>

          {/* Standardized Bottom Drag Resize Handle */}
          {allowDragResize && (
            <div
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              onDoubleClick={handleDoubleClick}
              className={cn(
                "w-full h-4.5 bg-zinc-100/90 dark:bg-[#16161a] border-t border-zinc-200/80 dark:border-white/5 flex items-center justify-center cursor-row-resize select-none transition-colors group shrink-0",
                isDragging
                  ? "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                  : "hover:bg-zinc-200/70 dark:hover:bg-[#202025] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              )}
              title="Tarik untuk mengubah tinggi (Klik 2x untuk reset)"
            >
              <div className="flex items-center gap-1.5">
                <GripHorizontal className="w-4 h-3.5 transition-transform group-hover:scale-110" />
                {isDragging && currentHeight && (
                  <span className="text-[9px] font-mono font-semibold px-1 rounded bg-purple-500 text-white animate-in fade-in duration-150">
                    {Math.round(currentHeight)}px
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {error ? (
          <p className="flex items-center gap-1 text-[11px] text-rose-500 dark:text-rose-400 font-medium font-sans">
            <AlertCircle className="w-3 h-3 shrink-0" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-zinc-500 dark:text-[#71717a] font-sans">{helperText}</p>
        ) : null}

        {/* Fullscreen Modal Expand */}
        {isExpanded && (
          <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md p-3 sm:p-6 md:p-10 flex flex-col items-center justify-center animate-in fade-in duration-200">
            <div className="w-full max-w-4xl h-[85vh] rounded-2xl bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden">
              <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3 bg-zinc-50 dark:bg-[#18181c] shrink-0">
                <div className="flex items-center gap-2.5">
                  <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
                      {expandTitle || label || "Mode Layar Penuh"}
                    </h3>
                    <span className="text-[11px] text-zinc-400">
                      Tampilan fokus layar penuh (Tekan ESC untuk kembali).
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsExpanded(false)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Selesai</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsExpanded(false)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 p-6 flex flex-col">
                <textarea
                  value={value}
                  onChange={onChange}
                  rows={20}
                  className="w-full flex-1 p-4 bg-transparent text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none font-sans leading-relaxed resize-none overflow-y-auto"
                  placeholder={props.placeholder}
                  autoFocus
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

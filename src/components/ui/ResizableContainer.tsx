"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { GripHorizontal, Maximize2, Minimize2, X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ResizableContainerProps {
  children: React.ReactNode;
  /** Label di atas form field */
  label?: string;
  /** Indikator field wajib diisi */
  required?: boolean;
  /** Tinggi awal dalam piksel (default: 200) */
  defaultHeight?: number;
  /** Tinggi minimum yang diizinkan (default: 120) */
  minHeight?: number;
  /** Tinggi maksimum yang diizinkan (default: 850) */
  maxHeight?: number;
  /** Aktifkan dragging expand handle di bawah (default: true) */
  allowDrag?: boolean;
  /** Aktifkan tombol expand fullscreen modal (default: true) */
  allowFullscreen?: boolean;
  /** Judul pada modal layar penuh */
  fullscreenTitle?: string;
  /** Teks bantuan atau informasi di bawah form */
  helperText?: string;
  /** Pesan error validasi */
  error?: string;
  /** Aksi tambahan di header sebelah tombol fullscreen */
  headerActions?: React.ReactNode;
  /** Class styling tambahan pada wrapper luar */
  className?: string;
  /** Class styling tambahan pada box container konten */
  contentClassName?: string;
  /** Callback saat tinggi diubah melalui drag */
  onHeightChange?: (height: number) => void;
}

/**
 * Standard ResizableContainer Component
 * Komponen terstandarisasi untuk membungkus form/input yang dapat:
 * 1. Di-drag ketinggiannya (Dragging Expand) secara real-time via bottom handle
 * 2. Di-expand ke modal layar penuh (Fullscreen Focus Mode)
 * 3. Di-reset tingginya dengan double click pada drag handle
 */
export function ResizableContainer({
  children,
  label,
  required,
  defaultHeight = 220,
  minHeight = 120,
  maxHeight = 850,
  allowDrag = true,
  allowFullscreen = true,
  fullscreenTitle,
  helperText,
  error,
  headerActions,
  className,
  contentClassName,
  onHeightChange,
}: ResizableContainerProps) {
  const [height, setHeight] = useState<number>(defaultHeight);
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const startYRef = useRef<number>(0);
  const startHeightRef = useRef<number>(defaultHeight);

  // Callback update height with clamping
  const updateHeight = useCallback(
    (newHeight: number) => {
      const clamped = Math.min(Math.max(newHeight, minHeight), maxHeight);
      setHeight(clamped);
      onHeightChange?.(clamped);
    },
    [minHeight, maxHeight, onHeightChange]
  );

  // Mouse Drag Handler
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    startYRef.current = e.clientY;
    startHeightRef.current = height;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientY - startYRef.current;
      updateHeight(startHeightRef.current + delta);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // Touch Drag Handler (Mobile/Tablet support)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    setIsDragging(true);
    startYRef.current = e.touches[0].clientY;
    startHeightRef.current = height;

    const handleTouchMove = (moveEvent: TouchEvent) => {
      if (moveEvent.touches.length !== 1) return;
      const delta = moveEvent.touches[0].clientY - startYRef.current;
      updateHeight(startHeightRef.current + delta);
    };

    const handleTouchEnd = () => {
      setIsDragging(false);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };

    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleTouchEnd);
  };

  // Reset to default height on double click
  const handleDoubleClick = () => {
    updateHeight(defaultHeight);
  };

  // Prevent scroll when fullscreen
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isFullscreen]);

  // Close fullscreen on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen]);

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {/* Header bar (Label & Top Expand Action) */}
      {(label || allowFullscreen || headerActions) && (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label className="font-semibold text-zinc-700 dark:text-[#ddc0c0] uppercase tracking-wider text-[11px] font-sans flex items-center gap-1">
              <span>{label}</span>
              {required && <span className="text-rose-500">*</span>}
            </label>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {headerActions}

            {allowFullscreen && (
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="text-[11px] text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:underline inline-flex items-center gap-1 font-medium transition-colors cursor-pointer select-none"
                title="Buka mode layar penuh (Fokus)"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Expand Layar Penuh</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Resizable Box */}
      <div
        style={{ height: `${height}px` }}
        className={cn(
          "relative flex flex-col w-full rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] shadow-2xs overflow-hidden transition-[border-color,box-shadow]",
          isDragging && "border-purple-500 ring-2 ring-purple-500/20 select-none",
          error && "border-rose-500 ring-1 ring-rose-500",
          contentClassName
        )}
      >
        {/* Child content area */}
        <div className="flex-1 overflow-auto w-full relative">{children}</div>

        {/* Bottom Drag Handle Bar */}
        {allowDrag && (
          <div
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onDoubleClick={handleDoubleClick}
            className={cn(
              "w-full h-4.5 bg-zinc-100/90 dark:bg-[#18181c] border-t border-zinc-200/80 dark:border-white/5 flex items-center justify-center cursor-row-resize select-none transition-colors group shrink-0",
              isDragging
                ? "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                : "hover:bg-zinc-200/70 dark:hover:bg-[#222227] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            )}
            title="Tarik ke bawah/atas untuk mengubah tinggi (Klik 2x untuk reset)"
          >
            <div className="flex items-center gap-1">
              <GripHorizontal className="w-4 h-3.5 transition-transform group-hover:scale-110" />
              {isDragging && (
                <span className="text-[9px] font-mono font-semibold px-1 rounded bg-purple-500 text-white animate-in fade-in duration-150">
                  {Math.round(height)}px
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Meta */}
      {(error || helperText || allowDrag) && (
        <div className="flex items-center justify-between gap-2 mt-0.5 text-[11px]">
          {error ? (
            <p className="text-rose-500 font-medium font-sans">{error}</p>
          ) : helperText ? (
            <p className="text-zinc-500 dark:text-[#71717a] font-sans">{helperText}</p>
          ) : (
            <div />
          )}

          {allowDrag && (
            <span className="text-[10px] text-zinc-400 font-mono hidden sm:inline select-none">
              Tarik handle bawah &bull; Klik 2x = reset ({defaultHeight}px)
            </span>
          )}
        </div>
      )}

      {/* Fullscreen Expand Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md p-3 sm:p-6 md:p-10 flex flex-col items-center justify-center animate-in fade-in duration-200">
          <div className="w-full max-w-5xl h-[90vh] rounded-2xl bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3 bg-zinc-50 dark:bg-[#18181c] shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
                    {fullscreenTitle || label || "Mode Layar Penuh"}
                  </h3>
                  <span className="text-[11px] text-zinc-400">
                    Tampilan luas bebas distraksi (Tekan ESC untuk kembali).
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Selesai &amp; Tutup</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Tutup (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-auto p-6 bg-white dark:bg-[#141417]">
              {children}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResizableContainer;

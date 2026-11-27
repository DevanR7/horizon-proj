"use client";

import React, { useRef, useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { sanitizeHtml } from "@/lib/sanitize";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2,
  RemoveFormatting,
  Minus,
  CornerDownLeft,
  Indent,
  Outdent,
  Maximize2,
  Minimize2,
  X,
  FileText,
  GripHorizontal,
} from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────

export interface RichTextEditorProps {
  /** HTML content string */
  value?: string;
  /** Callback with HTML content string */
  onChange?: (html: string) => void;
  /** Field label */
  label?: string;
  /** Error message */
  error?: string;
  /** Helper text below field */
  helperText?: string;
  /** Left icon (addon slot) */
  leftIcon?: React.ReactNode;
  /** Placeholder text */
  placeholder?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Whether the field is disabled */
  disabled?: boolean;
  /** Min height in px */
  minHeight?: number;
  /** Max height in px when resizing (default: 850) */
  maxHeight?: number;
  /** Whether dragging expand handle at bottom is enabled (default: true) */
  allowDragResize?: boolean;
  /** Additional class on root */
  className?: string;
  /** Input name for form data (hidden input with HTML) */
  name?: string;
  /** Whether expand fullscreen mode is enabled */
  allowExpand?: boolean;
  /** Title to display in expanded fullscreen modal */
  expandTitle?: string;
  /** Label for expand button */
  expandLabel?: string;
  /** Custom action slot in the header (e.g. InlineAITranslateAssist) */
  headerAction?: React.ReactNode;
}

// ─── Toolbar Button ────────────────────────────────────────────────

interface ToolbarBtnProps {
  icon: React.ReactNode;
  title: string;
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
}

function ToolbarBtn({ icon, title, active, onClick, disabled }: ToolbarBtnProps) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault(); // prevent losing focus from contentEditable
        onClick();
      }}
      disabled={disabled}
      title={title}
      className={cn(
        "w-7 h-7 flex items-center justify-center rounded-md transition-all shrink-0 cursor-pointer",
        active
          ? "bg-[#800020]/15 text-[#800020] dark:bg-[#ffb2b6]/15 dark:text-[#ffb2b6] shadow-xs font-bold"
          : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/80 dark:hover:bg-zinc-700/80 hover:text-zinc-800 dark:hover:text-zinc-200",
        disabled && "opacity-40 pointer-events-none cursor-not-allowed"
      )}
    >
      {icon}
    </button>
  );
}

// ─── Separator ─────────────────────────────────────────────────────

function ToolbarSep() {
  return (
    <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-700/80 mx-1 shrink-0" />
  );
}

// ─── Helper for Text Stats ─────────────────────────────────────────

function getTextStats(html: string) {
  if (!html) return { words: 0, chars: 0 };
  const plain = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const chars = plain.length;
  const words = plain ? plain.split(" ").filter(Boolean).length : 0;
  return { words, chars };
}

// ─── Main Component ────────────────────────────────────────────────

export function RichTextEditor({
  value = "",
  onChange,
  label,
  error,
  helperText,
  leftIcon,
  placeholder = "Mulai menulis dokumentasi atau studi kasus...",
  required,
  disabled,
  minHeight = 120,
  maxHeight = 850,
  allowDragResize = true,
  className,
  name,
  allowExpand = true,
  expandTitle,
  expandLabel = "Expand Layar Penuh",
  headerAction,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const modalEditorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentHeight, setCurrentHeight] = useState<number>(minHeight);
  const [isDraggingHeight, setIsDraggingHeight] = useState(false);
  const startDragYRef = useRef(0);
  const startDragHeightRef = useRef(minHeight);
  const isInitialMount = useRef(true);

  const getActiveEditor = useCallback(() => {
    if (isExpanded && modalEditorRef.current) {
      return modalEditorRef.current;
    }
    return editorRef.current;
  }, [isExpanded]);

  const handleOpenExpand = useCallback(() => {
    setIsExpanded(true);
  }, []);

  const handleCloseExpand = useCallback(() => {
    if (modalEditorRef.current) {
      const modalHtml = modalEditorRef.current.innerHTML;
      if (editorRef.current) {
        editorRef.current.innerHTML = modalHtml;
      }
      onChange?.(modalHtml);
    }
    setIsExpanded(false);
  }, [onChange]);

  // Sync currentHeight if minHeight prop changes
  useEffect(() => {
    setCurrentHeight(minHeight);
  }, [minHeight]);

  // Drag-to-resize mouse handler
  const handleMouseDownResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingHeight(true);
    startDragYRef.current = e.clientY;
    startDragHeightRef.current = currentHeight;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientY - startDragYRef.current;
      const clamped = Math.min(
        Math.max(startDragHeightRef.current + delta, minHeight),
        maxHeight
      );
      setCurrentHeight(clamped);
    };

    const handleMouseUp = () => {
      setIsDraggingHeight(false);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // Drag-to-resize touch handler
  const handleTouchStartResize = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    setIsDraggingHeight(true);
    startDragYRef.current = e.touches[0].clientY;
    startDragHeightRef.current = currentHeight;

    const handleTouchMove = (moveEvent: TouchEvent) => {
      if (moveEvent.touches.length !== 1) return;
      const delta = moveEvent.touches[0].clientY - startDragYRef.current;
      const clamped = Math.min(
        Math.max(startDragHeightRef.current + delta, minHeight),
        maxHeight
      );
      setCurrentHeight(clamped);
    };

    const handleTouchEnd = () => {
      setIsDraggingHeight(false);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };

    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleTouchEnd);
  };

  const handleDoubleClickReset = () => {
    setCurrentHeight(minHeight);
  };

  // Set initial content safely through allowlist sanitizer
  useEffect(() => {
    if (editorRef.current && isInitialMount.current) {
      editorRef.current.innerHTML = sanitizeHtml(value);
      isInitialMount.current = false;
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync external value changes (e.g., reset form, AI reader, translation) safely
  useEffect(() => {
    if (!isInitialMount.current && editorRef.current) {
      const safeExternalValue = sanitizeHtml(value);
      const currentHTML = editorRef.current.innerHTML;
      if (
        safeExternalValue !== currentHTML &&
        (safeExternalValue === "" ||
          normalizeHTML(safeExternalValue) !== normalizeHTML(currentHTML))
      ) {
        editorRef.current.innerHTML = safeExternalValue;
        if (
          modalEditorRef.current &&
          normalizeHTML(modalEditorRef.current.innerHTML) !==
            normalizeHTML(safeExternalValue)
        ) {
          modalEditorRef.current.innerHTML = safeExternalValue;
        }
      }
    }
  }, [value]);

  // Sync to modal when opened
  useEffect(() => {
    if (isExpanded) {
      const timer = setTimeout(() => {
        if (modalEditorRef.current) {
          const content = editorRef.current
            ? sanitizeHtml(editorRef.current.innerHTML)
            : sanitizeHtml(value);
          modalEditorRef.current.innerHTML = content;
          modalEditorRef.current.focus();
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isExpanded]); // eslint-disable-line react-hooks/exhaustive-deps

  const normalizeHTML = (html: string) =>
    html.replace(/\s+/g, " ").replace(/<br\s*\/?>/gi, "").trim();

  // Query active formats at cursor position
  const updateActiveFormats = useCallback(() => {
    const fmts = new Set<string>();
    if (document.queryCommandState("bold")) fmts.add("bold");
    if (document.queryCommandState("italic")) fmts.add("italic");
    if (document.queryCommandState("underline")) fmts.add("underline");
    if (document.queryCommandState("strikeThrough")) fmts.add("strikeThrough");
    if (document.queryCommandState("insertUnorderedList")) fmts.add("ul");
    if (document.queryCommandState("insertOrderedList")) fmts.add("ol");
    if (document.queryCommandState("justifyLeft")) fmts.add("justifyLeft");
    if (document.queryCommandState("justifyCenter")) fmts.add("justifyCenter");
    if (document.queryCommandState("justifyRight")) fmts.add("justifyRight");
    if (document.queryCommandState("justifyFull")) fmts.add("justifyFull");
    setActiveFormats(fmts);
  }, []);

  const handleInput = useCallback(
    (e?: React.FormEvent<HTMLDivElement>) => {
      const activeEl = (e?.currentTarget as HTMLDivElement) || getActiveEditor();
      if (activeEl) {
        const rawHtml = activeEl.innerHTML;
        const plainCheck = rawHtml.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, "").trim();
        const normalizedOutput =
          plainCheck === "" && !/(<hr|<ul|<ol|<li)/i.test(rawHtml) ? "" : rawHtml;

        onChange?.(normalizedOutput);
        updateActiveFormats();

        // Always keep both editors in sync in real-time
        if (isExpanded) {
          if (editorRef.current && editorRef.current !== activeEl) {
            editorRef.current.innerHTML = rawHtml;
          }
        } else {
          if (modalEditorRef.current && modalEditorRef.current !== activeEl) {
            modalEditorRef.current.innerHTML = rawHtml;
          }
        }
      }
    },
    [getActiveEditor, isExpanded, onChange, updateActiveFormats]
  );

  const execCommand = useCallback(
    (cmd: string, val?: string) => {
      const activeEl = getActiveEditor();
      activeEl?.focus();
      try {
        document.execCommand("styleWithCSS", false, "true");
      } catch {
        // Browser may disallow styleWithCSS; fallback handled cleanly by CSS rules
      }
      document.execCommand(cmd, false, val);
      if (activeEl) {
        const html = activeEl.innerHTML;
        onChange?.(html);
        if (isExpanded && editorRef.current && editorRef.current !== activeEl) {
          editorRef.current.innerHTML = html;
        } else if (!isExpanded && modalEditorRef.current && modalEditorRef.current !== activeEl) {
          modalEditorRef.current.innerHTML = html;
        }
      }
      updateActiveFormats();
      activeEl?.focus();
    },
    [getActiveEditor, isExpanded, onChange, updateActiveFormats]
  );

  // Insert an aligned sub-line without bullet (Shift + Enter inside <li>)
  const insertSubLine = useCallback(() => {
    const activeEl = getActiveEditor();
    if (!activeEl) return;
    activeEl.focus();

    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) {
      document.execCommand("insertLineBreak");
      handleInput();
      return;
    }

    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    const currentLi =
      node.nodeType === Node.ELEMENT_NODE
        ? (node as Element).closest("li")
        : node.parentElement?.closest("li");

    if (currentLi) {
      const prevLi = currentLi.previousElementSibling;

      if (prevLi && prevLi.tagName === "LI") {
        const br = document.createElement("br");
        prevLi.appendChild(br);

        let targetNode: Node = br;
        while (currentLi.firstChild) {
          targetNode = currentLi.firstChild;
          prevLi.appendChild(targetNode);
        }
        currentLi.remove();

        const newRange = document.createRange();
        if (targetNode === br) {
          newRange.setStartAfter(br);
        } else {
          newRange.selectNodeContents(targetNode);
        }
        newRange.collapse(false);
        selection.removeAllRanges();
        selection.addRange(newRange);
        handleInput();
        return;
      }
    }

    // Default soft break
    document.execCommand("insertLineBreak");
    handleInput();
  }, [getActiveEditor, handleInput]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Escape closes expanded mode
      if (e.key === "Escape" && isExpanded) {
        handleCloseExpand();
        return;
      }

      // Shift + Enter: Aligned sub-line without new bullet
      if (e.key === "Enter" && e.shiftKey) {
        e.preventDefault();
        insertSubLine();
        return;
      }

      // Tab / Shift + Tab: Indent / Outdent
      if (e.key === "Tab") {
        e.preventDefault();
        if (e.shiftKey) {
          execCommand("outdent");
        } else {
          execCommand("indent");
        }
        return;
      }

      // Keyboard shortcuts
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case "b":
            e.preventDefault();
            execCommand("bold");
            break;
          case "i":
            e.preventDefault();
            execCommand("italic");
            break;
          case "u":
            e.preventDefault();
            execCommand("underline");
            break;
          case "z":
            if (e.shiftKey) {
              e.preventDefault();
              execCommand("redo");
            }
            break;
          case "y":
            e.preventDefault();
            execCommand("redo");
            break;
        }
      }
    },
    [execCommand, handleCloseExpand, insertSubLine, isExpanded]
  );

  const handleSelectionChange = useCallback(() => {
    if (isFocused) updateActiveFormats();
  }, [isFocused, updateActiveFormats]);

  useEffect(() => {
    document.addEventListener("selectionchange", handleSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", handleSelectionChange);
  }, [handleSelectionChange]);

  // Lock background scroll when expanded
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

  const isEmpty =
    !value ||
    value === "<br>" ||
    value === "<div><br></div>" ||
    normalizeHTML(value) === "" ||
    normalizeHTML(value)
      .replace(/<(?!img\b|hr\b)[^>]*>/gi, "")
      .replace(/&nbsp;/gi, " ")
      .trim() === "";

  const stats = getTextStats(value);

  // ── Toolbar Element ──
  const renderToolbar = (inModal = false) => (
    <div
      className={cn(
        "flex items-center gap-0.5 px-2.5 py-1.5 border-b border-zinc-200 dark:border-[#27272a] bg-zinc-100/70 dark:bg-[#16161a]/90 flex-wrap select-none",
        inModal && "px-4 py-2 bg-zinc-100 dark:bg-[#18181c]"
      )}
    >
      {/* 1. Bold, Italic, Underline, Strikethrough */}
      <ToolbarBtn
        icon={<Bold className="w-3.5 h-3.5" />}
        title="Tebal (Ctrl+B)"
        active={activeFormats.has("bold")}
        onClick={() => execCommand("bold")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<Italic className="w-3.5 h-3.5" />}
        title="Miring (Ctrl+I)"
        active={activeFormats.has("italic")}
        onClick={() => execCommand("italic")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<Underline className="w-3.5 h-3.5" />}
        title="Garis Bawah (Ctrl+U)"
        active={activeFormats.has("underline")}
        onClick={() => execCommand("underline")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<Strikethrough className="w-3.5 h-3.5" />}
        title="Coret Teks"
        active={activeFormats.has("strikeThrough")}
        onClick={() => execCommand("strikeThrough")}
        disabled={disabled}
      />

      <ToolbarSep />

      {/* 2. Lists */}
      <ToolbarBtn
        icon={<List className="w-3.5 h-3.5" />}
        title="Daftar Poin (Bullet)"
        active={activeFormats.has("ul")}
        onClick={() => execCommand("insertUnorderedList")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<ListOrdered className="w-3.5 h-3.5" />}
        title="Daftar Nomor (Numbering)"
        active={activeFormats.has("ol")}
        onClick={() => execCommand("insertOrderedList")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<CornerDownLeft className="w-3.5 h-3.5" />}
        title="Baris Penjelasan Sejajar (Shift + Enter): Sub-line tanpa bullet baru"
        onClick={insertSubLine}
        disabled={disabled}
      />

      <ToolbarSep />

      {/* 3. Alignments: Left, Center, Right, Justify */}
      <ToolbarBtn
        icon={<AlignLeft className="w-3.5 h-3.5" />}
        title="Rata Kiri"
        active={activeFormats.has("justifyLeft")}
        onClick={() => execCommand("justifyLeft")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<AlignCenter className="w-3.5 h-3.5" />}
        title="Rata Tengah"
        active={activeFormats.has("justifyCenter")}
        onClick={() => execCommand("justifyCenter")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<AlignRight className="w-3.5 h-3.5" />}
        title="Rata Kanan"
        active={activeFormats.has("justifyRight")}
        onClick={() => execCommand("justifyRight")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<AlignJustify className="w-3.5 h-3.5" />}
        title="Rata Kanan Kiri (Justify)"
        active={activeFormats.has("justifyFull")}
        onClick={() => execCommand("justifyFull")}
        disabled={disabled}
      />

      <ToolbarSep />

      {/* 4. Indent / Outdent */}
      <ToolbarBtn
        icon={<Indent className="w-3.5 h-3.5" />}
        title="Geser Masuk / Indent (Tab)"
        onClick={() => execCommand("indent")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<Outdent className="w-3.5 h-3.5" />}
        title="Geser Keluar / Outdent (Shift + Tab)"
        onClick={() => execCommand("outdent")}
        disabled={disabled}
      />

      <ToolbarSep />

      {/* 5. Utility: Divider & Remove format */}
      <ToolbarBtn
        icon={<Minus className="w-3.5 h-3.5" />}
        title="Garis Pembatas Horizontal"
        onClick={() => execCommand("insertHorizontalRule")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<RemoveFormatting className="w-3.5 h-3.5" />}
        title="Hapus Format Terpilih"
        onClick={() => execCommand("removeFormat")}
        disabled={disabled}
      />

      <ToolbarSep />

      {/* 6. Undo & Redo */}
      <ToolbarBtn
        icon={<Undo2 className="w-3.5 h-3.5" />}
        title="Urungkan / Undo (Ctrl+Z)"
        onClick={() => execCommand("undo")}
        disabled={disabled}
      />
      <ToolbarBtn
        icon={<Redo2 className="w-3.5 h-3.5" />}
        title="Ulangi / Redo (Ctrl+Y)"
        onClick={() => execCommand("redo")}
        disabled={disabled}
      />

      {/* 7. Fullscreen / Expand Trigger (Pojok Kanan) */}
      {allowExpand && (
        <div className="ml-auto flex items-center gap-1.5 pl-2">
          <ToolbarBtn
            icon={
              inModal ? (
                <Minimize2 className="w-3.5 h-3.5 text-purple-500" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 text-zinc-500 hover:text-purple-500" />
              )
            }
            title={
              inModal
                ? "Perkecil / Keluar Layar Penuh (Esc)"
                : "Perluas Editor ke Layar Penuh (Distraction-Free Mode)"
            }
            active={inModal}
            onClick={inModal ? handleCloseExpand : handleOpenExpand}
            disabled={disabled}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label className="font-semibold text-zinc-700 dark:text-[#ddc0c0] uppercase tracking-wider text-[11px] font-sans flex items-center gap-1">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>

          <div className="flex items-center gap-2">
            {headerAction}
            {allowExpand && (
              <button
                type="button"
                onClick={handleOpenExpand}
                className="text-[11px] text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>{expandLabel}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Hidden input for form data */}
      {name && <input type="hidden" name={name} value={value} />}

      {/* Editor Box */}
      <div
        className={cn(
          "group relative flex flex-col w-full rounded-xl bg-zinc-50 dark:bg-[#0e0e11] border border-zinc-200 dark:border-[#27272a] transition-all overflow-hidden shadow-2xs",
          isFocused && "border-[#800020] dark:border-[#ffb2b6]/50 ring-1 ring-[#800020] dark:ring-[#ffb2b6]/50",
          isDraggingHeight && "border-purple-500 ring-2 ring-purple-500/20 select-none",
          error && "border-rose-500 ring-1 ring-rose-500",
          disabled && "opacity-50 bg-zinc-100 dark:bg-zinc-900 pointer-events-none"
        )}
      >
        {/* Inline Toolbar */}
        {renderToolbar(false)}

        {/* Editor Area */}
        <div className="relative flex">
          {leftIcon && (
            <div className="px-3 pt-3 flex items-start justify-center bg-zinc-100/80 dark:bg-[#16161a] border-r border-zinc-200 dark:border-[#27272a] text-zinc-500 dark:text-[#a1a1aa] shrink-0 select-none transition-colors group-focus-within:text-[#800020] dark:group-focus-within:text-[#ffb2b6]">
              {leftIcon}
            </div>
          )}

          <div className="relative flex-1">
            {/* Placeholder */}
            {isEmpty && !isFocused && (
              <div className="absolute inset-0 px-3.5 pt-3 text-xs text-zinc-400 dark:text-zinc-500 pointer-events-none font-sans leading-relaxed">
                {placeholder}
              </div>
            )}

            <div
              ref={editorRef}
              contentEditable={!disabled}
              suppressContentEditableWarning
              onInput={handleInput}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                setIsFocused(false);
                updateActiveFormats();
              }}
              onKeyDown={handleKeyDown}
              className="prose-editor w-full px-3.5 py-3 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 font-sans outline-none focus:outline-none min-h-[110px] leading-relaxed overflow-y-auto"
              style={{ minHeight: `${currentHeight}px`, maxHeight: `${maxHeight}px` }}
            />
          </div>
        </div>

        {/* Bottom Drag-to-Resize Handle Bar */}
        {allowDragResize && !isExpanded && (
          <div
            onMouseDown={handleMouseDownResize}
            onTouchStart={handleTouchStartResize}
            onDoubleClick={handleDoubleClickReset}
            className={cn(
              "w-full h-4.5 bg-zinc-100/90 dark:bg-[#16161a] border-t border-zinc-200/80 dark:border-white/5 flex items-center justify-center cursor-row-resize select-none transition-colors group shrink-0",
              isDraggingHeight
                ? "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                : "hover:bg-zinc-200/70 dark:hover:bg-[#202025] text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            )}
            title="Tarik untuk mengubah tinggi editor (Klik 2x untuk reset)"
          >
            <div className="flex items-center gap-1.5">
              <GripHorizontal className="w-4 h-3.5 transition-transform group-hover:scale-110" />
              {isDraggingHeight && (
                <span className="text-[9px] font-mono font-semibold px-1 rounded bg-purple-500 text-white animate-in fade-in duration-150">
                  {Math.round(currentHeight)}px
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Meta: Helper & Statistics */}
      <div className="flex items-center justify-between gap-2 mt-0.5 text-[11px]">
        {error ? (
          <p className="text-rose-500 font-medium font-sans">{error}</p>
        ) : helperText ? (
          <p className="text-zinc-500 dark:text-[#71717a] font-sans">{helperText}</p>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3 shrink-0 text-zinc-400 dark:text-zinc-500 font-mono text-[10px]">
          <span>
            {stats.words} kata &bull; {stats.chars} karakter
          </span>
          {allowDragResize && (
            <span className="hidden md:inline text-[10px] text-zinc-400">
              Tarik handle bawah ({Math.round(currentHeight)}px)
            </span>
          )}
          <span className="hidden sm:inline text-[10px] text-zinc-400">
            Shift + Enter = subline
          </span>
        </div>
      </div>

      {/* ── EXPANDED FULLSCREEN MODAL ─────────────────────────────── */}
      {isExpanded && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md p-3 sm:p-6 md:p-10 flex flex-col items-center justify-center animate-in fade-in duration-200">
          <div className="w-full max-w-5xl h-[90vh] rounded-2xl bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3 bg-zinc-50 dark:bg-[#18181c]">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-geist">
                    {expandTitle || label || "Distraction-Free Rich Text Editor"}
                  </h3>
                  <span className="text-[11px] text-zinc-400">
                    Mode layar penuh untuk fokus menyusun dokumentasi berkualitas tinggi.
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {headerAction}
                <div className="px-2.5 py-1 rounded-lg bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-mono text-xs">
                  {stats.words} kata &bull; {stats.chars} karakter
                </div>

                <button
                  type="button"
                  onClick={handleCloseExpand}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700 transition-colors shadow-xs cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Selesai (Esc)</span>
                </button>
              </div>
            </div>

            {/* Modal Toolbar */}
            {renderToolbar(true)}

            {/* Modal Writing Canvas */}
            <div className="relative flex-1 overflow-y-auto p-6 sm:p-8 bg-white dark:bg-[#121215]">
              {isEmpty && !isFocused && (
                <div className="absolute top-8 left-8 text-sm text-zinc-400 pointer-events-none">
                  {placeholder}
                </div>
              )}

              <div
                ref={modalEditorRef}
                contentEditable={!disabled}
                suppressContentEditableWarning
                onInput={handleInput}
                onFocus={() => setIsFocused(true)}
                onBlur={() => {
                  setIsFocused(false);
                  updateActiveFormats();
                }}
                onKeyDown={handleKeyDown}
                className="prose-editor w-full h-full min-h-[400px] text-sm sm:text-base text-zinc-900 dark:text-zinc-100 font-sans outline-none leading-relaxed"
              />
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-2.5 border-t border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#18181c] flex items-center justify-between text-xs text-zinc-400">
              <span>
                Tip: Tekan <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-[10px]">Esc</kbd> kapan saja untuk kembali ke formulir.
              </span>
              <span className="font-mono text-[11px] text-purple-600 dark:text-purple-400 font-medium">
                Auto-saved to form
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

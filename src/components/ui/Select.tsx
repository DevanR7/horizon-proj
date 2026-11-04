"use client";

import { useState, useRef, useEffect, ReactNode } from "react";
import { ChevronDown, Check, Search } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  icon?: ReactNode;
  description?: string;
}

interface CustomSelectProps {
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  size?: "sm" | "md";
  direction?: "up" | "down";
  searchable?: boolean;
  searchPlaceholder?: string;
  variant?: "default" | "monochrome";
}

export function CustomSelect({
  name,
  value,
  onChange,
  options,
  placeholder = "Pilih opsi...",
  disabled = false,
  className = "",
  size = "md",
  direction = "down",
  searchable,
  searchPlaceholder,
  variant = "default",
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const isSearchable = searchable ?? options.length > 7;
  const isMono = variant === "monochrome";

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Close dropdown on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
    setSearchQuery("");
  };

  const filteredOptions = searchQuery.trim()
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          opt.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
          opt.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : options;

  const isSmall = size === "sm";

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {/* Hidden input to support HTML form submission & Server Actions */}
      {name && <input type="hidden" name={name} value={value} />}

      {/* Custom Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          const next = !isOpen;
          setIsOpen(next);
          if (!next) setSearchQuery("");
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full font-sans ${
          isSmall ? "h-8 px-2.5 rounded-lg text-xs" : "h-10 px-3.5 rounded-xl text-xs sm:text-sm"
        } border font-medium flex items-center justify-between transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          isMono
            ? isOpen
              ? "border-mono-border-strong ring-1 ring-mono-border-strong bg-mono-surface text-mono-text-primary shadow-xs"
              : "border-mono-border-subtle bg-mono-surface hover:border-mono-border-hover text-mono-text-primary"
            : isOpen
            ? "border-[#ffb2b6] dark:border-[#800020] ring-1 ring-[#800020]/50 bg-white dark:bg-[#1f1f22] text-zinc-900 dark:text-white shadow-md shadow-[#6b081e]/10"
            : "border-zinc-200 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#0e0e11] hover:border-zinc-300 dark:hover:border-[#3f3f46] hover:bg-zinc-100/50 dark:hover:bg-[#131316] text-zinc-800 dark:text-[#e4e1e5]"
        }`}
      >
        <div className="flex items-center gap-2 truncate">
          {selectedOption?.icon && (
            <span className="shrink-0 flex items-center justify-center">
              {selectedOption.icon}
            </span>
          )}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            isOpen
              ? isMono
                ? "rotate-180 text-mono-text-primary"
                : "rotate-180 text-[#800020] dark:text-[#ffb2b6]"
              : isMono
              ? "text-mono-text-muted"
              : "text-zinc-400 dark:text-[#71717a]"
          }`}
        />
      </button>

      {/* Popover Dropdown Content */}
      {isOpen && (
        <div
          role="listbox"
          className={`absolute z-[70] left-0 right-0 ${
            direction === "up" ? "bottom-full mb-1.5" : "top-full mt-1.5"
          } p-1.5 rounded-xl border shadow-xl overflow-hidden animate-fadeIn ${
            isMono
              ? "bg-mono-surface border-mono-border-subtle shadow-black/20 text-mono-text-primary"
              : "bg-white dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#27272a] shadow-black/20 dark:shadow-black/50"
          }`}
        >
          {isSearchable && (
            <div
              className={`p-1 border-b mb-1.5 ${
                isMono ? "border-mono-border-subtle" : "border-zinc-100 dark:border-[#27272a]"
              }`}
            >
              <div className="relative flex items-center">
                <Search
                  className={`w-3.5 h-3.5 absolute left-2.5 pointer-events-none ${
                    isMono ? "text-mono-text-muted" : "text-zinc-400 dark:text-zinc-500"
                  }`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholder || "Cari opsi..."}
                  className={`w-full pl-8 pr-2.5 py-1 text-xs rounded-lg font-sans focus:outline-hidden ${
                    isMono
                      ? "bg-mono-surface-muted border border-mono-border-subtle text-mono-text-primary placeholder:text-mono-text-muted focus:border-mono-border-strong"
                      : "bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-[#27272a] text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:border-[#800020] dark:focus:border-[#ffb2b6]"
                  }`}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto flex flex-col gap-0.5">
            {filteredOptions.length === 0 ? (
              <div
                className={`px-3 py-4 text-center text-xs font-sans ${
                  isMono ? "text-mono-text-muted" : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                Tidak ada opsi ditemukan
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <div
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`px-3 py-2 rounded-lg text-xs font-sans font-medium cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                      isMono
                        ? isSelected
                          ? "bg-mono-surface-muted text-mono-text-primary font-semibold"
                          : "text-mono-text-secondary hover:bg-mono-surface-muted/70 hover:text-mono-text-primary"
                        : isSelected
                        ? "bg-[#6b081e]/10 dark:bg-[#6b081e]/30 text-[#800020] dark:text-[#ffb2b6] font-semibold"
                        : "text-zinc-700 dark:text-[#a1a1aa] hover:bg-zinc-100 dark:hover:bg-[#1f1f22] hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {opt.icon && (
                        <span className="shrink-0 flex items-center justify-center">
                          {opt.icon}
                        </span>
                      )}
                      <div className="flex flex-col min-w-0">
                        <span className="truncate">{opt.label}</span>
                        {opt.description && (
                          <span
                            className={`text-[10px] font-normal truncate ${
                              isMono
                                ? "text-mono-text-muted"
                                : "text-zinc-400 dark:text-[#71717a]"
                            }`}
                          >
                            {opt.description}
                          </span>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isMono
                            ? "text-mono-accent"
                            : "text-[#800020] dark:text-[#ffb2b6]"
                        }`}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
export default CustomSelect;

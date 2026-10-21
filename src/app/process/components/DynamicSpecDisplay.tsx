"use client";

import type { DynamicSpecData } from "../types";

export function DynamicSpecDisplay({
  data,
  isId,
  deepDive = false,
}: {
  data: DynamicSpecData | any;
  isId: boolean;
  deepDive?: boolean;
}) {
  if (!data) return null;

  // Primary: Structured Engineering Process Practices
  if (data.practices && Array.isArray(data.practices)) {
    const list =
      isId && data.practicesId && Array.isArray(data.practicesId)
        ? data.practicesId
        : data.practices;
    const category =
      isId && data.categoryId
        ? data.categoryId
        : data.category || (isId ? "Aktivitas Utama" : "Key Activities");
    const milestone = isId && data.milestoneId ? data.milestoneId : data.milestone;

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs pb-1.5 border-b border-stone-200/60 dark:border-[#2E2A27]">
          <span className="font-mono text-[11px] text-stone-500 dark:text-stone-400 font-medium tracking-wide">
            {category}
          </span>
          {milestone && (
            <span className="text-[11px] font-mono text-stone-400 dark:text-stone-500 truncate max-w-[220px]">
              {milestone}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          {list.slice(0, deepDive ? undefined : 3).map((item: string, idx: number) => (
            <div
              key={idx}
              className="flex items-start gap-2 p-2 rounded-xl bg-stone-50/70 dark:bg-[#141211]/50 border border-stone-200/60 dark:border-[#2E2A27]/80 text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-light"
            >
              <span className="font-mono text-[11px] text-stone-400 dark:text-stone-500 shrink-0 mt-0.5 w-3.5">
                {idx + 1}.
              </span>
              <span className="flex-1">{item}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Fallback: If custom text or plain lines (e.g. 1 line = 1 practice)
  if (data.rawText && typeof data.rawText === "string") {
    const lines = data.rawText
      .split("\n")
      .map((l: string) => l.trim().replace(/^[-*•\d+.]\s*/, ""))
      .filter(Boolean);

    if (lines.length > 0) {
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs pb-1.5 border-b border-stone-200/60 dark:border-[#2E2A27]">
            <span className="font-mono text-[11px] text-stone-500 dark:text-stone-400 font-medium tracking-wide">
              {isId ? "Aktivitas Utama" : "Key Activities"}
            </span>
          </div>

          <div className="space-y-1.5">
            {lines.slice(0, deepDive ? undefined : 3).map((item: string, idx: number) => (
              <div
                key={idx}
                className="flex items-start gap-2 p-2 rounded-xl bg-stone-50/70 dark:bg-[#141211]/50 border border-stone-200/60 dark:border-[#2E2A27]/80 text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-light"
              >
                <span className="font-mono text-[11px] text-stone-400 dark:text-stone-500 shrink-0 mt-0.5 w-3.5">
                  {idx + 1}.
                </span>
                <span className="flex-1">{item}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="p-3 rounded-xl bg-stone-50/70 dark:bg-[#141211]/50 border border-stone-200/70 dark:border-[#2E2A27] text-xs text-stone-600 dark:text-stone-400 leading-relaxed font-light">
        {data.rawText}
      </div>
    );
  }

  return null;
}

"use client";

import React from "react";
import { Mail, Inbox, CheckCircle2, Clock, ChevronRight } from "lucide-react";
import { FilterTab, MessageItem } from "../types";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

interface MessagesStatsCardsProps {
  totalCount: number;
  unreadCount: number;
  readCount: number;
  latestMessage?: MessageItem | null;
  activeFilter: FilterTab;
  onFilterChange: (tab: FilterTab) => void;
  onSelectMessage?: (msg: MessageItem) => void;
}

export function MessagesStatsCards({
  totalCount,
  unreadCount,
  readCount,
  latestMessage,
  activeFilter,
  onFilterChange,
  onSelectMessage,
}: MessagesStatsCardsProps) {
  const { t, language } = useLanguage();
  const mDict = t.admin.messages;

  const readPercentage =
    totalCount > 0 ? Math.round((readCount / totalCount) * 100) : 0;

  const formatRelativeTime = (d?: Date | string) => {
    if (!d) return mDict.statNoMessages;
    const date = new Date(d);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) {
      const diffMins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
      return mDict.timeJustNow.includes("{count}")
        ? mDict.timeJustNow.replace("{count}", String(diffMins))
        : `${diffMins} min ago`;
    }
    if (diffHours < 24) {
      return mDict.timeHoursAgo.replace("{count}", String(diffHours));
    }
    if (diffDays === 1) {
      return mDict.timeYesterday;
    }
    if (diffDays < 7) {
      return mDict.timeDaysAgo.replace("{count}", String(diffDays));
    }
    return date.toLocaleDateString(language === "id" ? "id-ID" : "en-US", {
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-4.5 font-sans">
      {/* 1. Total Messages */}
      <button
        type="button"
        onClick={() => onFilterChange("ALL")}
        className={cn(
          "relative text-left rounded-2xl p-5 transition-all duration-200 cursor-pointer select-none border group flex flex-col justify-between min-h-[148px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]",
          "bg-white dark:bg-[#18181b]",
          activeFilter === "ALL"
            ? "border-[#800020] dark:border-[#ffb2b6]/40 shadow-sm ring-1 ring-[#800020]/20 dark:ring-[#ffb2b6]/20"
            : "border-zinc-200/90 dark:border-[#27272a] hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs"
        )}
      >
        <div className="flex items-start justify-between w-full gap-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-[#a1a1aa] font-semibold">
                {mDict.statTotalTitle}
              </span>
              {activeFilter === "ALL" && (
                <span className="text-[9px] px-2 py-0.5 rounded font-geist font-medium bg-[#800020]/10 text-[#800020] dark:text-[#ffb2b6]">
                  {mDict.statActiveBadge}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-geist text-zinc-900 dark:text-white tracking-tight">
                {totalCount}
              </span>
              <span className="text-xs text-zinc-500 dark:text-[#a1a1aa] font-medium">
                {mDict.statUnitMessages}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-[#27272a] flex items-center justify-center text-zinc-600 dark:text-zinc-300 group-hover:scale-105 transition-transform shrink-0">
            <Inbox className="w-5 h-5 text-[#800020] dark:text-[#ffb2b6]" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px] text-zinc-500 dark:text-[#a1a1aa]">
          <span>{mDict.statTotalSubtext}</span>
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1 group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6]">
            {mDict.statViewAll} <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </button>

      {/* 2. Unread Messages */}
      <button
        type="button"
        onClick={() => onFilterChange("UNREAD")}
        className={cn(
          "relative text-left rounded-2xl p-5 transition-all duration-200 cursor-pointer select-none border group flex flex-col justify-between min-h-[148px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]",
          "bg-white dark:bg-[#18181b]",
          unreadCount > 0
            ? "border-rose-200 dark:border-rose-900/40"
            : "border-zinc-200/90 dark:border-[#27272a]",
          activeFilter === "UNREAD"
            ? "border-rose-500 dark:border-rose-400 shadow-sm ring-1 ring-rose-500/20"
            : "hover:border-rose-300 dark:hover:border-rose-800/60 hover:shadow-xs"
        )}
      >
        <div className="flex items-start justify-between w-full gap-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-[#a1a1aa] font-semibold">
                {mDict.statUnreadTitle}
              </span>
              {unreadCount > 0 && (
                <span className="inline-flex rounded-full h-2 w-2 bg-rose-500 shrink-0" />
              )}
              {activeFilter === "UNREAD" && (
                <span className="text-[9px] px-2 py-0.5 rounded font-geist font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400">
                  {mDict.statActiveBadge}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  "text-3xl font-bold font-geist tracking-tight",
                  unreadCount > 0
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-zinc-900 dark:text-white"
                )}
              >
                {unreadCount}
              </span>
              <span
                className={cn(
                  "text-xs font-medium",
                  unreadCount > 0
                    ? "text-rose-600 dark:text-rose-400 font-semibold"
                    : "text-emerald-600 dark:text-emerald-400"
                )}
              >
                {unreadCount > 0 ? mDict.statNeedActionBadge : mDict.statUnreadUnit}
              </span>
            </div>
          </div>
          <div
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform",
              unreadCount > 0
                ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40"
                : "bg-zinc-100 dark:bg-[#27272a] text-zinc-500 dark:text-zinc-400"
            )}
          >
            <Mail className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px] text-zinc-500 dark:text-[#a1a1aa]">
          <span>{mDict.statUnreadSubtext}</span>
          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
            {unreadCount > 0 ? mDict.statFilterUnread : mDict.statUnreadUnit} <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </button>

      {/* 3. Review Rate (Read) */}
      <button
        type="button"
        onClick={() => onFilterChange("READ")}
        className={cn(
          "relative text-left rounded-2xl p-5 transition-all duration-200 cursor-pointer select-none border group flex flex-col justify-between min-h-[148px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]",
          "bg-white dark:bg-[#18181b]",
          activeFilter === "READ"
            ? "border-emerald-500 dark:border-emerald-400 shadow-sm ring-1 ring-emerald-500/20"
            : "border-zinc-200/90 dark:border-[#27272a] hover:border-emerald-300 dark:hover:border-emerald-800/60 hover:shadow-xs"
        )}
      >
        <div className="flex items-start justify-between w-full gap-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-[#a1a1aa] font-semibold">
                {mDict.statReadTitle}
              </span>
              {activeFilter === "READ" && (
                <span className="text-[9px] px-2 py-0.5 rounded font-geist font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  {mDict.statActiveBadge}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-geist text-zinc-900 dark:text-white tracking-tight">
                {readPercentage}%
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {readCount}/{totalCount}
              </span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70">
          <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${readPercentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-2">
            <span>{mDict.statReadPercentage}</span>
            <span className="text-zinc-600 dark:text-zinc-300 font-medium">
              {mDict.statReadSubtext.replace("{count}", String(readCount))}
            </span>
          </div>
        </div>
      </button>

      {/* 4. Latest Message */}
      <button
        type="button"
        disabled={!latestMessage}
        onClick={() => {
          if (latestMessage && onSelectMessage) {
            onSelectMessage(latestMessage);
          }
        }}
        className={cn(
          "relative text-left rounded-2xl p-5 transition-all duration-200 border flex flex-col justify-between min-h-[148px] select-none",
          "bg-white dark:bg-[#18181b] border-zinc-200/90 dark:border-[#27272a]",
          latestMessage
            ? "cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
            : "cursor-default opacity-85"
        )}
      >
        <div className="flex items-start justify-between w-full gap-3">
          <div className="space-y-1.5 min-w-0 pr-2">
            <span className="text-[11px] font-geist uppercase tracking-wider text-zinc-500 dark:text-[#a1a1aa] font-semibold">
              {mDict.statLatestTitle}
            </span>
            <div
              className="text-sm font-bold text-zinc-900 dark:text-white truncate font-geist group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors"
              title={latestMessage?.name || "-"}
            >
              {latestMessage ? latestMessage.name : mDict.statLatestUnit}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">
              {latestMessage ? formatRelativeTime(latestMessage.createdAt) : mDict.statLatestFrom}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-[#27272a]/70 flex items-center justify-between text-[11px] text-zinc-500 dark:text-[#a1a1aa]">
          <span>{mDict.statTotalSubtext}</span>
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {latestMessage ? mDict.statReadNow : "Standby"}
          </span>
        </div>
      </button>
    </div>
  );
}

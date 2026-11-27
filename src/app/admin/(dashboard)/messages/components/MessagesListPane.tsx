"use client";

import React from "react";
import { Inbox, Mail, MailOpen, Trash2 } from "lucide-react";
import { Button, Pagination, Tooltip } from "@/components/ui";
import { AdminCard, AdminEmptyState, AdminTableCheckbox } from "@/components/admin";
import { MessageItem, FilterTab } from "../types";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";

interface MessagesListPaneProps {
  filtered: MessageItem[];
  paginatedMessages: MessageItem[];
  search: string;
  filter: FilterTab;
  onResetFilter: () => void;
  selectedMessage: MessageItem | null;
  selectedIds: number[];
  onSelectMessage: (msg: MessageItem) => void;
  onToggleCheck: (id: number, e: React.MouseEvent) => void;
  onToggleRead: (msg: MessageItem, e?: React.MouseEvent) => void;
  onQuickDelete?: (msg: MessageItem, e: React.MouseEvent) => void;
  safeCurrentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  getInitials: (name: string) => string;
}

export function MessagesListPane({
  filtered,
  paginatedMessages,
  search,
  filter,
  onResetFilter,
  selectedMessage,
  selectedIds,
  onSelectMessage,
  onToggleCheck,
  onToggleRead,
  onQuickDelete,
  safeCurrentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  getInitials,
}: MessagesListPaneProps) {
  const { t, language } = useLanguage();
  const mDict = t.admin.messages;

  if (filtered.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] shadow-xs bg-white dark:bg-[#18181b] p-8">
        <AdminEmptyState
          icon={<Inbox className="w-8 h-8 text-zinc-400" />}
          title={mDict.emptyInboxTitle}
          description={
            search
              ? mDict.emptyInboxSearch.replace("{search}", search)
              : filter === "UNREAD"
              ? mDict.emptyInboxUnread
              : filter === "READ"
              ? mDict.emptyInboxRead
              : mDict.emptyInboxDefault
          }
          action={
            search || filter !== "ALL" ? (
              <Button variant="secondary" size="xs" onClick={onResetFilter}>
                {mDict.btnResetFilterAll}
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  // Format short timestamp
  const formatListDate = (dateVal: Date | string) => {
    const d = new Date(dateVal);
    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    const locale = language === "id" ? "id-ID" : "en-US";
    if (isToday) {
      return d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
    }
    return d.toLocaleDateString(locale, { day: "numeric", month: "short" });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Messages List Container */}
      <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] overflow-hidden divide-y divide-zinc-100 dark:divide-[#27272a]/70 shadow-xs">
        {paginatedMessages.map((msg) => {
          const isSelected = selectedMessage?.id === msg.id;
          const isChecked = selectedIds.includes(msg.id);
          const isUnread = !msg.isRead;
          const dateLabel = formatListDate(msg.createdAt);

          return (
            <div
              key={msg.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectMessage(msg)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectMessage(msg);
                }
              }}
              className={cn(
                "group relative p-4 sm:p-4.5 text-xs cursor-pointer transition-all duration-150 flex items-start gap-3.5 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:ring-inset",
                isSelected
                  ? "bg-[#800020]/5 dark:bg-[#ffb2b6]/5 border-l-4 border-l-[#800020] dark:border-l-[#ffb2b6]"
                  : isUnread
                  ? "bg-rose-50/20 dark:bg-[#6b081e]/10 hover:bg-zinc-50 dark:hover:bg-[#202025]"
                  : "bg-white dark:bg-[#18181b] hover:bg-zinc-50/90 dark:hover:bg-[#1f1f23]"
              )}
            >
              {/* Checkbox */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-1 shrink-0 flex items-center"
              >
                <AdminTableCheckbox
                  checked={isChecked}
                  onChange={() => onToggleCheck(msg.id, { stopPropagation: () => {} } as any)}
                  aria-label={isChecked ? "Batalkan pilihan" : `Pilih pesan dari ${msg.name}`}
                />
              </div>

              {/* Initials Avatar */}
              <div
                className={cn(
                  "w-9 h-9 rounded-xl font-geist font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs mt-0.5 transition-colors",
                  isUnread
                    ? "bg-[#800020] text-white"
                    : "bg-zinc-100 dark:bg-[#27272a] text-zinc-700 dark:text-zinc-300"
                )}
              >
                {getInitials(msg.name)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    {isUnread && (
                      <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    )}
                    <span
                      className={cn(
                        "truncate text-xs",
                        isUnread
                          ? "font-bold text-zinc-900 dark:text-white"
                          : "font-medium text-zinc-700 dark:text-zinc-300"
                      )}
                    >
                      {msg.name}
                    </span>
                  </div>

                  <span className="text-[10px] font-sans text-zinc-400 shrink-0">
                    {dateLabel}
                  </span>
                </div>

                {/* Subject */}
                <div
                  className={cn(
                    "text-xs truncate mb-1.5",
                    isUnread
                      ? "font-semibold text-zinc-800 dark:text-zinc-100"
                      : "font-normal text-zinc-600 dark:text-zinc-400"
                  )}
                >
                  {msg.subject || mDict.noSubject}
                </div>

                {/* Excerpt */}
                <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] line-clamp-2 leading-relaxed">
                  {msg.message}
                </p>
              </div>

              {/* Quick Hover & Focus Actions */}
              <div className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex items-center gap-1 self-center shrink-0">
                <Tooltip
                  content={msg.isRead ? mDict.tooltipMarkUnread : mDict.tooltipMarkRead}
                  side="top"
                >
                  <button
                    type="button"
                    onClick={(e) => onToggleRead(msg, e)}
                    aria-label={msg.isRead ? mDict.tooltipMarkUnread : mDict.tooltipMarkRead}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                  >
                    {msg.isRead ? (
                      <Mail className="w-3.5 h-3.5" />
                    ) : (
                      <MailOpen className="w-3.5 h-3.5 text-emerald-500" />
                    )}
                  </button>
                </Tooltip>

                {onQuickDelete && (
                  <Tooltip content={mDict.tooltipDeleteMessage} side="top">
                    <button
                      type="button"
                      onClick={(e) => onQuickDelete(msg, e)}
                      aria-label={mDict.tooltipDeleteMessage}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Bar with ample margin */}
      {totalItems > pageSize && (
        <div className="pt-2">
          <Pagination
            currentPage={safeCurrentPage}
            totalItems={totalItems}
            pageSize={pageSize}
            pageSizeOptions={[5, 10, 20]}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            showItemCount={true}
            showPageSizeSelector={true}
          />
        </div>
      )}
    </div>
  );
}
export default MessagesListPane;

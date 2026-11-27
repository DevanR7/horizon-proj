"use client";

import React from "react";
import { Search, X, ArrowUpDown } from "lucide-react";
import { Input, TabSwitcher, TabItem, Tooltip, Badge } from "@/components/ui";
import { AdminTableCheckbox } from "@/components/admin";
import { FilterTab, SortOrder } from "../types";
import { useLanguage } from "@/context/LanguageContext";

interface MessagesFilterBarProps {
  filter: FilterTab;
  totalCount: number;
  unreadCount: number;
  readCount: number;
  onFilterChange: (newFilter: FilterTab) => void;
  search: string;
  onSearchChange: (val: string) => void;
  sortOrder: SortOrder;
  onSortOrderChange: (val: SortOrder) => void;
  hasMessagesOnPage: boolean;
  isCurrentPageAllSelected: boolean;
  isCurrentPageSomeSelected?: boolean;
  selectedCount: number;
  onToggleSelectAll: () => void;
  onClearSelection?: () => void;
}

export function MessagesFilterBar({
  filter,
  totalCount,
  unreadCount,
  readCount,
  onFilterChange,
  search,
  onSearchChange,
  sortOrder,
  onSortOrderChange,
  hasMessagesOnPage,
  isCurrentPageAllSelected,
  isCurrentPageSomeSelected,
  selectedCount,
  onToggleSelectAll,
  onClearSelection,
}: MessagesFilterBarProps) {
  const { t } = useLanguage();
  const mDict = t.admin.messages;

  const filterTabs: TabItem<FilterTab>[] = [
    {
      id: "ALL",
      label: mDict.tabAll,
      badge: totalCount,
    },
    {
      id: "UNREAD",
      label: mDict.tabUnread,
      badge: unreadCount,
    },
    {
      id: "READ",
      label: mDict.tabRead,
      badge: readCount,
    },
  ];

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] p-5 shadow-xs flex flex-col gap-4">
      {/* Top Filter Tabs & Sort Toggle */}
      <div className="flex items-center justify-between gap-3 max-w-full min-w-0 flex-wrap">
        <TabSwitcher<FilterTab>
          tabs={filterTabs}
          activeTab={filter}
          onChange={onFilterChange}
          size="sm"
        />

        {/* Sort Toggle */}
        <Tooltip content={mDict.sortToggleTitle} side="top">
          <button
            type="button"
            onClick={() =>
              onSortOrderChange(sortOrder === "NEWEST" ? "OLDEST" : "NEWEST")
            }
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-[#27272a] bg-zinc-50 dark:bg-[#1e1e22] text-xs font-geist font-medium text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
            aria-label={mDict.sortToggleTitle}
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
            <span>{sortOrder === "NEWEST" ? mDict.sortNewest : mDict.sortOldest}</span>
          </button>
        </Tooltip>
      </div>

      {/* Search Input with Clear Button */}
      <div className="relative">
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={mDict.searchPlaceholder}
          leftIcon={<Search className="w-4 h-4 text-zinc-400" />}
          className="w-full"
        />
        {search && (
          <Tooltip content={mDict.searchClearAria || "Hapus pencarian"} side="top">
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer p-1"
              aria-label={mDict.searchClearAria}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </Tooltip>
        )}
      </div>

      {/* Bulk Selection Bar (Shows when messages exist on page) */}
      {hasMessagesOnPage && (
        <div className="flex items-center justify-between pt-3.5 border-t border-zinc-100 dark:border-[#27272a]/70 text-xs">
          <div className="flex items-center gap-2.5">
            <AdminTableCheckbox
              checked={isCurrentPageAllSelected}
              indeterminate={isCurrentPageSomeSelected}
              onChange={onToggleSelectAll}
              aria-label={mDict.selectAllOnPage}
            />
            <span
              onClick={onToggleSelectAll}
              className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer select-none font-medium text-xs"
            >
              {mDict.selectAllOnPage}
            </span>
          </div>

          {selectedCount > 0 && (
            <div className="flex items-center gap-2.5">
              <Badge variant="burgundy" size="sm">
                {mDict.selectedCount.replace("{count}", String(selectedCount))}
              </Badge>
              {onClearSelection && (
                <button
                  type="button"
                  onClick={onClearSelection}
                  className="text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] rounded"
                >
                  Batal
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export default MessagesFilterBar;

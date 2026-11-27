"use client";

import React from "react";
import Link from "next/link";
import { Mail, ArrowUpRight, Inbox } from "lucide-react";
import { useLanguage, Trans } from "@/context/LanguageContext";

interface MessageItem {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: Date | string;
}

interface OverviewRecentMessagesProps {
  messages: MessageItem[];
  totalCount: number;
}

export function OverviewRecentMessages({
  messages,
  totalCount,
}: OverviewRecentMessagesProps) {
  const { t, language } = useLanguage();

  return (
    <div className="rounded-2xl bg-white dark:bg-[#151518] border border-zinc-200 dark:border-[#27272a] p-6 shadow-sm dark:shadow-md font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-[#27272a]">
        <div>
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2 uppercase">
            <Mail className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            <Trans>{t.admin.overview.recentMessagesTitle}</Trans>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-0.5">
            <Trans>{t.admin.overview.recentMessagesDesc}</Trans>
          </p>
        </div>
        <Link
          href="/admin/messages"
          className="text-xs font-semibold text-[#800020] dark:text-[#ffb2b6] hover:underline flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
        >
          <Trans>{t.admin.overview.openInbox}</Trans> ({totalCount})
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {messages.length === 0 ? (
        <div className="py-10 text-center text-xs text-zinc-500 dark:text-[#71717a] space-y-1">
          <Inbox className="w-6 h-6 mx-auto text-zinc-300 dark:text-[#3f3f46] mb-2" />
          <p>
            <Trans>{t.admin.overview.noMessages}</Trans>
          </p>
          <p className="text-[11px] text-zinc-400 dark:text-[#52525b]">
            <Trans>{t.admin.overview.noMessagesSub}</Trans>
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-[#27272a]/60 mt-2">
          {messages.map((msg) => (
            <Link
              key={msg.id}
              href="/admin/messages"
              className="py-3 px-3 -mx-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-[#1f1f22]/70 transition-colors flex items-center justify-between gap-4 block group focus-visible:ring-2 focus-visible:ring-[#800020] focus-visible:outline-hidden"
            >
              <div className="min-w-0 flex items-center gap-3">
                {!msg.isRead ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#800020] dark:bg-[#ffb2b6] shrink-0" />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-[#27272a] shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-zinc-900 dark:text-white group-hover:text-[#800020] dark:group-hover:text-[#ffb2b6] transition-colors truncate max-w-[140px]">
                      {msg.name}
                    </span>
                    <span className="text-[11px] text-zinc-500 dark:text-[#71717a] font-sans truncate max-w-[160px]">
                      {msg.email}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-600 dark:text-[#a1a1aa] truncate mt-0.5 max-w-md font-sans">
                    {msg.subject ? `[${msg.subject}] ` : ""}
                    {msg.message || t.admin.overview.noSubject}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right font-sans text-[10px] text-zinc-400 dark:text-[#71717a]">
                {new Date(msg.createdAt).toLocaleDateString(language === "id" ? "id-ID" : "en-US", {
                  day: "numeric",
                  month: "short",
                })}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

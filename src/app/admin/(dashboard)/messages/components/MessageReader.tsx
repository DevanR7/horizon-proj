"use client";

import React, { useState } from "react";
import {
  Mail,
  MailOpen,
  Trash2,
  Copy,
  Check,
  Clock,
  Lightbulb,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { Button, Badge, Tooltip } from "@/components/ui";
import { AdminActionMenu } from "@/components/admin";
import { MessageItem } from "../types";
import { QuickReplySection } from "./QuickReplySection";
import { useLanguage } from "@/context/LanguageContext";

interface MessageReaderProps {
  message: MessageItem | null;
  isPending: boolean;
  onToggleRead: (msg: MessageItem) => void;
  onDelete: (msg: MessageItem) => void;
  senderInitials: (name: string) => string;
}

export function MessageReader({
  message,
  isPending,
  onToggleRead,
  onDelete,
  senderInitials,
}: MessageReaderProps) {
  const { t, language } = useLanguage();
  const mDict = t.admin.messages;

  const [copiedEmail, setCopiedEmail] = useState(false);

  if (!message) {
    return (
      <div className="rounded-2xl p-12 flex flex-col items-center justify-center text-center min-h-[440px] border border-dashed border-zinc-200 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#121216]/40">
        <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 flex items-center justify-center text-zinc-400 mb-4 shadow-inner">
          <Mail className="w-7 h-7 text-[#800020] dark:text-[#ffb2b6]" />
        </div>
        <h3 className="text-base font-bold text-zinc-900 dark:text-white font-geist">
          {mDict.readerEmptyTitle}
        </h3>
        <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] mt-2 max-w-sm leading-relaxed">
          {mDict.readerEmptyDesc}
        </p>
      </div>
    );
  }

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(message.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const wordCount = message.message.trim().split(/\s+/).filter(Boolean).length;
  const charCount = message.message.length;

  const formattedDate = new Date(message.createdAt).toLocaleString(
    language === "id" ? "id-ID" : "en-US",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  return (
    <div className="flex flex-col gap-5 font-sans">
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-white dark:bg-[#18181b] p-6 sm:p-7 shadow-sm flex flex-col gap-6">
        {/* 1. Reader Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 pb-5 border-b border-zinc-100 dark:border-[#27272a]">
          <div className="flex items-start gap-4 min-w-0">
            {/* Avatar Initials Circle */}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#800020] to-[#990026] text-white font-geist font-bold text-sm flex items-center justify-center shadow-sm shrink-0">
              {senderInitials(message.name)}
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight font-geist truncate">
                  {message.name}
                </h2>
                {message.isRead ? (
                  <Badge variant="zinc" size="sm">
                    {mDict.badgeReviewed}
                  </Badge>
                ) : (
                  <Badge variant="burgundy" size="sm">
                    {mDict.badgeUnread}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <a
                  href={`mailto:${encodeURIComponent(message.email)}`}
                  className="text-zinc-600 dark:text-[#a1a1aa] hover:text-[#800020] dark:hover:text-[#ffb2b6] hover:underline font-sans truncate"
                >
                  {message.email}
                </a>
                <Tooltip
                  content={
                    copiedEmail
                      ? (language === "id" ? "Email tersalin!" : "Email copied!")
                      : (language === "id" ? "Salin alamat email" : "Copy email address")
                  }
                  side="top"
                >
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020]"
                    aria-label={mDict.copyEmailSuccess}
                  >
                    {copiedEmail ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </Tooltip>
              </div>
            </div>
          </div>

          {/* Quick Header Actions: Toggle Read + Action Menu */}
          <div className="flex items-center gap-2 shrink-0 self-start">
            <Button
              variant="outline"
              size="xs"
              onClick={() => onToggleRead(message)}
              disabled={isPending}
              leftIcon={
                message.isRead ? (
                  <Mail className="w-3.5 h-3.5 text-zinc-500" />
                ) : (
                  <MailOpen className="w-3.5 h-3.5 text-emerald-500" />
                )
              }
            >
              {message.isRead ? mDict.btnToggleMarkUnread : mDict.btnToggleMarkRead}
            </Button>

            <AdminActionMenu
              size="sm"
              mode="dots"
              disabled={isPending}
              items={[
                {
                  label: language === "id" ? "Kirim Email Langsung" : "Open Mail Client",
                  icon: <Mail className="w-4 h-4" />,
                  href: `mailto:${encodeURIComponent(message.email)}?subject=Re:%20${encodeURIComponent(message.subject || "Message")}`,
                  external: true,
                },
                {
                  label: copiedEmail
                    ? (language === "id" ? "Email Tersalin!" : "Email Copied!")
                    : (language === "id" ? "Salin Alamat Email" : "Copy Email"),
                  icon: copiedEmail ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />,
                  onClick: handleCopyEmail,
                },
                { separator: true },
                {
                  label: mDict.btnDelete,
                  icon: <Trash2 className="w-4 h-4" />,
                  variant: "danger",
                  onClick: () => onDelete(message),
                },
              ]}
            />
          </div>
        </div>

        {/* 2. Subject & Timing Meta */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-zinc-500 dark:text-[#a1a1aa]">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>{formattedDate}</span>
            </div>
            <span className="text-[11px] font-geist font-medium text-zinc-400">
              Inquiry ID #{message.id}
            </span>
          </div>

          {/* Subject Banner */}
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#121215] border border-zinc-200/80 dark:border-[#27272a] flex items-center gap-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#800020]/10 dark:bg-[#ffb2b6]/10 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-[#800020] dark:text-[#ffb2b6]" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <span className="text-[10px] uppercase font-geist font-bold tracking-wider text-zinc-400 block">
                {mDict.sectionSubjectHeading}
              </span>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {message.subject || mDict.noSubject}
              </p>
            </div>
          </div>
        </div>

        {/* 3. Message Body Content Box */}
        <div className="p-6 rounded-2xl bg-zinc-50/70 dark:bg-[#0e0e11] border border-zinc-200/80 dark:border-[#27272a] text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap font-sans min-h-[190px] flex flex-col justify-between shadow-inner">
          <div className="select-text">{message.message}</div>

          <div className="mt-6 pt-4 border-t border-zinc-200/60 dark:border-[#27272a]/60 flex items-center justify-between text-xs text-zinc-400">
            <span>
              {mDict.metaWordCount
                ? mDict.metaWordCount.replace("{words}", String(wordCount)).replace("{chars}", String(charCount))
                : `${wordCount} words • ${charCount} chars`}
            </span>
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              {language === "id" ? "Tervalidasi via Formulir Kontak" : "Validated via Contact Form"}
            </span>
          </div>
        </div>

        {/* 4. Modular Quick Reply Assistant */}
        <QuickReplySection message={message} />
      </div>

      {/* 5. Quick Best Practice Tip */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-zinc-200/90 dark:border-[#27272a] shadow-xs flex items-start gap-4">
        <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40 flex items-center justify-center shrink-0 mt-0.5">
          <Lightbulb className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-zinc-900 dark:text-white font-geist">
            {language === "id"
              ? "Respons Cepat Membuka Peluang Proyek"
              : "Fast Responses Unlock Project Opportunities"}
          </h4>
          <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] leading-relaxed">
            {language === "id"
              ? "Menjawab pesan dalam waktu < 24 jam memberikan kesan profesional dan meningkatkan tingkat konversi diskusi kerja sama hingga 60%. Gunakan draf template di atas untuk balasan efisien."
              : "Replying within 24 hours creates a professional impression and increases conversion rates by up to 60%. Use the quick templates above for fast replies."}
          </p>
        </div>
      </div>
    </div>
  );
}
export default MessageReader;

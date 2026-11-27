"use client";

import React, { useState, useEffect } from "react";
import {
  Reply,
  Copy,
  Check,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import { Button, Textarea } from "@/components/ui";
import {
  AdminFormAlert,
  useAdminFormValidation,
  FormValidationSchema,
} from "@/components/admin";
import { MessageItem, ReplyTemplate } from "../types";
import { useLanguage } from "@/context/LanguageContext";

interface QuickReplySectionProps {
  message: MessageItem;
}

function getTemplates(pDict: any, isId: boolean): ReplyTemplate[] {
  return [
    {
      id: "accept-discuss",
      title: pDict.tmplAcceptTitle,
      badge: pDict.tmplAcceptBadge,
      description: pDict.tmplAcceptDesc,
      getSubject: (msg) =>
        isId
          ? `Re: ${msg.subject || "Diskusi Kerja Sama Portofolio"}`
          : `Re: ${msg.subject || "Portfolio Collaboration Discussion"}`,
      getBody: (msg) =>
        isId
          ? `Halo ${msg.name},\n\nTerima kasih telah menghubungi saya melalui formulir portofolio. Saya telah membaca pesan Anda mengenai "${msg.subject || "proyek kolaborasi"}" dan sangat tertarik untuk mendiskusikannya lebih lanjut.\n\nKapan kira-kira waktu luang Anda minggu ini untuk diskusi singkat atau online call (Google Meet / Zoom)?\n\nSalam hangat,\nDevan Ramiro Putra\nFull-Stack Developer & UI/UX Designer`
          : `Hi ${msg.name},\n\nThank you for reaching out via my portfolio contact form. I have read your message regarding "${msg.subject || "project collaboration"}" and would love to discuss this further.\n\nWhen would you be available this week for a brief online call (Google Meet / Zoom)?\n\nWarm regards,\nDevan Ramiro Putra\nFull-Stack Developer & UI/UX Designer`,
    },
    {
      id: "request-brief",
      title: pDict.tmplBriefTitle,
      badge: pDict.tmplBriefBadge,
      description: pDict.tmplBriefDesc,
      getSubject: (msg) =>
        isId
          ? `Re: [Detail Scope] ${msg.subject || "Proyek Pengembangan"}`
          : `Re: [Project Scope] ${msg.subject || "Development Project"}`,
      getBody: (msg) =>
        isId
          ? `Halo ${msg.name},\n\nTerima kasih atas pesan dan ketertarikan Anda untuk bekerja sama.\n\nAgar saya dapat memberikan estimasi solusi, timeline, dan alokasi sumber daya yang akurat, apakah Anda memiliki dokumen brief atau ringkasan scope fitur yang ingin dibangun?\n\nSaya siap meninjau dokumen tersebut dan mengatur sesi briefing teknis berikutnya.\n\nSalam hangat,\nDevan Ramiro Putra`
          : `Hi ${msg.name},\n\nThank you for your message and interest in collaborating.\n\nIn order for me to provide an accurate estimate, timeline, and resource allocation, do you have a project brief or scope overview document?\n\nI look forward to reviewing it and scheduling a technical briefing session.\n\nBest regards,\nDevan Ramiro Putra`,
    },
    {
      id: "schedule-call",
      title: pDict.tmplScheduleTitle,
      badge: pDict.tmplScheduleBadge,
      description: pDict.tmplScheduleDesc,
      getSubject: (msg) =>
        isId
          ? `Re: Jadwal Call Diskusi · ${msg.name}`
          : `Re: Discussion Call Schedule · ${msg.name}`,
      getBody: (msg) =>
        isId
          ? `Halo ${msg.name},\n\nTerima kasih atas pesannya. Saya menyambut baik tawaran diskusi ini.\n\nBerikut beberapa opsi waktu luang saya:\n- Hari kerja: Pukul 14.00 - 17.00 WIB\n- Opsi platform: Google Meet atau Zoom\n\nSilakan pilih waktu yang paling sesuai untuk Anda, atau beri tahu ketersediaan jadwal tim Anda.\n\nSalam,\nDevan Ramiro Putra`
          : `Hi ${msg.name},\n\nThank you for your message. I welcome the opportunity to discuss your project.\n\nHere are some of my upcoming available windows:\n- Weekdays: 2:00 PM - 5:00 PM (GMT+7)\n- Preferred platforms: Google Meet or Zoom\n\nPlease let me know which time works best for you, or feel free to share your team's availability.\n\nBest regards,\nDevan Ramiro Putra`,
    },
    {
      id: "polite-decline",
      title: pDict.tmplDeclineTitle,
      badge: pDict.tmplDeclineBadge,
      description: pDict.tmplDeclineDesc,
      getSubject: (msg) =>
        isId
          ? `Re: ${msg.subject || "Inquiry Kolaborasi"}`
          : `Re: ${msg.subject || "Collaboration Inquiry"}`,
      getBody: (msg) =>
        isId
          ? `Halo ${msg.name},\n\nTerima kasih banyak atas ketertarikan Anda untuk berkolaborasi.\n\nSaat ini kapasitas proyek saya sedang teralokasi penuh untuk beberapa waktu ke depan, sehingga saya belum dapat mengambil komitmen proyek baru dengan timeline yang optimal.\n\nSemoga proyek Anda berjalan lancar dan sukses. Mari tetap terhubung untuk peluang kerja sama di masa mendatang!\n\nSalam hormat,\nDevan Ramiro Putra`
          : `Hi ${msg.name},\n\nThank you very much for your interest in working together.\n\nCurrently my project capacity is fully committed for the near future, so I am unable to take on new projects with an optimal timeline.\n\nI wish you all the best with your project and let's stay connected for future opportunities!\n\nBest regards,\nDevan Ramiro Putra`,
    },
  ];
}

interface QuickReplyValidationForm {
  body: string;
}

const quickReplyValidationSchema: FormValidationSchema<QuickReplyValidationForm> = {
  body: {
    required: "Isi draf email balasan wajib diisi",
    label: "Draf Pesan",
    elementId: "quick-reply-body",
  },
};

export function QuickReplySection({ message }: QuickReplySectionProps) {
  const { t, language } = useLanguage();
  const mDict = t.admin.messages;
  const isId = language === "id";

  const templates = React.useMemo(() => getTemplates(mDict, isId), [mDict, isId]);

  const [isOpen, setIsOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("accept-discuss");
  const [customSubject, setCustomSubject] = useState("");
  const [customBody, setCustomBody] = useState("");
  const [copied, setCopied] = useState(false);

  const { errors, validate, clearError } = useAdminFormValidation(
    quickReplyValidationSchema,
    { showToastOnInvalid: true }
  );

  // Sync when message or template changes
  useEffect(() => {
    const tmpl = templates.find((t) => t.id === selectedTemplateId) || templates[0];
    setCustomSubject(tmpl.getSubject(message));
    setCustomBody(tmpl.getBody(message));
    setCopied(false);
  }, [message, selectedTemplateId, templates]);

  const handleSelectTemplate = (id: string) => {
    setSelectedTemplateId(id);
    const tmpl = templates.find((t) => t.id === id) || templates[0];
    setCustomSubject(tmpl.getSubject(message));
    setCustomBody(tmpl.getBody(message));
    setCopied(false);
  };

  const handleResetToTemplate = () => {
    const tmpl = templates.find((t) => t.id === selectedTemplateId) || templates[0];
    setCustomSubject(tmpl.getSubject(message));
    setCustomBody(tmpl.getBody(message));
    setCopied(false);
  };

  const handleCopyBody = () => {
    const isValid = validate({ body: customBody });
    if (!isValid) return;
    navigator.clipboard.writeText(customBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMailtoClick = (e: React.MouseEvent) => {
    const isValid = validate({ body: customBody });
    if (!isValid) {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(
    customSubject
  )}&body=${encodeURIComponent(customBody)}`;

  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-[#27272a] bg-zinc-50/70 dark:bg-[#121215] overflow-hidden transition-all shadow-2xs">
      {/* Header bar that can toggle open/close */}
      <div className="p-4.5 sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#800020]/10 dark:bg-[#ffb2b6]/10 text-[#800020] dark:text-[#ffb2b6] flex items-center justify-center shrink-0">
            <Reply className="w-4 h-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white font-geist">
                {mDict.quickReplyTitle}
              </h4>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-zinc-200/80 dark:bg-[#27272a] text-zinc-600 dark:text-zinc-300">
                Draft Generator
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-[#a1a1aa] truncate">
              {mDict.quickReplySubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={mailtoHref}
            onClick={handleMailtoClick}
            className="inline-flex"
            title="Buka langsung di aplikasi email Anda"
          >
            <Button
              type="button"
              variant="primary"
              size="xs"
              leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              {mDict.btnSendViaMailClient}
            </Button>
          </a>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setIsOpen(!isOpen)}
            className="text-zinc-600 dark:text-zinc-300"
          >
            {isOpen ? (
              <span className="flex items-center gap-1.5">
                {isId ? "Tutup" : "Close"} <ChevronUp className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                {isId ? "Edit Draf" : "Edit Draft"} <ChevronDown className="w-3.5 h-3.5" />
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Expanded Quick Composer */}
      {isOpen && (
        <div className="p-5 pt-4 border-t border-zinc-200/80 dark:border-[#27272a]/80 space-y-4">
          <AdminFormAlert errors={errors} />

          {/* Template pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-geist font-semibold text-zinc-400 uppercase tracking-wider mr-1">
              {mDict.chooseTemplate}
            </span>
            {templates.map((tmpl) => {
              const isSelected = selectedTemplateId === tmpl.id;
              return (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tmpl.id)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-geist font-medium transition-all cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] ${
                    isSelected
                      ? "bg-[#800020] text-white shadow-xs"
                      : "bg-white dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#27272a] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#27272a]"
                  }`}
                >
                  <span>{tmpl.title}</span>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-zinc-100 dark:bg-[#27272a] text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    {tmpl.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Draft text area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-[#a1a1aa]">
              <span className="font-medium truncate max-w-md">{mDict.labelEmailSubject} {customSubject}</span>
              <button
                type="button"
                onClick={handleResetToTemplate}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 flex items-center gap-1 text-[11px] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800020] rounded"
                title="Reset text to default template"
              >
                <RotateCcw className="w-3 h-3" /> {mDict.btnResetToTemplate}
              </button>
            </div>

            <Textarea
              id="quick-reply-body"
              value={customBody}
              onChange={(e) => {
                setCustomBody(e.target.value);
                clearError("body");
              }}
              error={errors.body}
              rows={6}
              className="w-full text-xs font-sans leading-relaxed bg-white dark:bg-[#18181b] border-zinc-200 dark:border-[#27272a] text-zinc-800 dark:text-zinc-200 rounded-xl p-3.5"
              placeholder={mDict.labelEmailBody}
            />
          </div>

          {/* Actions footer */}
          <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
            <span className="text-xs text-zinc-400">
              {isId ? "Penerima:" : "To:"} <strong className="text-zinc-600 dark:text-zinc-300 font-sans">{message.email}</strong>
            </span>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleCopyBody}
                leftIcon={
                  copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-zinc-500" />
                  )
                }
              >
                {copied ? mDict.btnCopied : mDict.btnCopyBody}
              </Button>

              <a href={mailtoHref} onClick={handleMailtoClick} className="inline-flex">
                <Button
                  type="button"
                  variant="primary"
                  size="xs"
                  leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
                >
                  {mDict.btnSendViaMailClient}
                </Button>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

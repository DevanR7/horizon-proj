"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, CheckCircle2, ArrowRight, AlertCircle, X, RefreshCw } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  general?: string;
}

interface ContactFormProps {
  name: string;
  setName: (v: string) => void;
  senderEmail: string;
  setSenderEmail: (v: string) => void;
  selectedType: string;
  setSelectedType: (v: string) => void;
  projectTypes: string[];
  customSubject: string;
  setCustomSubject: (v: string) => void;
  message: string;
  setMessage: (v: string) => void;
  honeypot: string;
  setHoneypot: (v: string) => void;
  isPending: boolean;
  isSubmitted: boolean;
  setIsSubmitted: (v: boolean) => void;
  lastSubmittedName: string;
  onSubmit: (e: React.FormEvent) => void;
  isId: boolean;
  errors: ContactFormErrors;
  onClearError: (field: keyof ContactFormErrors) => void;
}

export function ContactForm({
  name,
  setName,
  senderEmail,
  setSenderEmail,
  selectedType,
  setSelectedType,
  projectTypes,
  customSubject,
  setCustomSubject,
  message,
  setMessage,
  honeypot,
  setHoneypot,
  isPending,
  isSubmitted,
  setIsSubmitted,
  lastSubmittedName,
  onSubmit,
  isId,
  errors,
  onClearError,
}: ContactFormProps) {
  const { t } = useLanguage();
  const [countdown, setCountdown] = useState(10);

  // Auto-refresh timer: Setelah pesan terkirim, hitung mundur 10 detik lalu muat ulang halaman
  useEffect(() => {
    if (!isSubmitted) {
      setCountdown(10);
      return;
    }

    setCountdown(10);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          window.location.reload();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSubmitted]);

  return (
    <ScrollReveal
      direction="up"
      distance={20}
      delay={120}
      className="lg:col-span-7"
    >
      <div className="relative p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#1C1917]/80 border border-stone-200/80 dark:border-[#2E2A27] shadow-xs backdrop-blur-xl overflow-hidden">
        {/* Animated Loading Bar indicator saat submit berlangsung */}
        {isPending && (
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[#C29B72] to-transparent animate-pulse z-30" />
        )}

        {isSubmitted ? (
          /* Minimalist Clean Success State with 10s Auto-Refresh */
          <div className="py-12 px-2 text-center space-y-5 animate-in fade-in duration-300">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1.5 max-w-sm mx-auto">
              <h3 className="font-geist text-xl font-bold text-zinc-900 dark:text-white">
                <Trans>{t.contactPage.successTitle}</Trans>
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">
                {isId
                  ? `Terima kasih ${lastSubmittedName ? `${lastSubmittedName}, ` : ""}pesan Anda sudah tersimpan di inbox saya. Saya akan membalas via email segera.`
                  : `Thank you ${lastSubmittedName ? `${lastSubmittedName}, ` : ""}your message has been delivered to my inbox. I will reply to your email shortly.`}
              </p>
            </div>

            {/* Auto-refresh countdown indicator (10 detik) */}
            <div className="p-3.5 max-w-xs mx-auto rounded-xl bg-stone-100/70 dark:bg-zinc-900/60 border border-stone-200/80 dark:border-zinc-800 text-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <RefreshCw className="w-3 h-3 animate-spin text-[#C29B72]" />
                  {isId ? "Memuat ulang otomatis:" : "Auto-refreshing in:"}
                </span>
                <span className="font-mono font-bold text-zinc-900 dark:text-white">
                  {countdown}s
                </span>
              </div>
              <div className="w-full bg-stone-200 dark:bg-zinc-800 h-1 rounded-full overflow-hidden">
                <div
                  className="bg-[#C29B72] h-full transition-all duration-1000 ease-linear rounded-full"
                  style={{ width: `${(countdown / 10) * 100}%` }}
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="text-xs font-semibold text-[#8f663c] dark:text-[#e9bf93] hover:underline cursor-pointer flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                {isId ? "Muat ulang sekarang" : "Refresh now"}
              </button>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer"
              >
                <Trans>{t.contactPage.sendAnother}</Trans>
              </button>
            </div>
          </div>
        ) : (
          /* Clean Form */
          <form id="contact-public-form" onSubmit={onSubmit} noValidate className="space-y-5">
            <div>
              <h3 className="font-geist text-base font-bold text-zinc-900 dark:text-white mb-1">
                <Trans>{t.contactPage.formTitle}</Trans>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-light">
                <Trans>{t.contactPage.formDesc}</Trans>
              </p>
            </div>

            {/* Top Inline Alert Banner when validation errors exist */}
            <AnimatePresence>
              {Object.keys(errors).length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="p-3.5 sm:p-4 rounded-xl border border-rose-500/30 bg-rose-50/90 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-3 shadow-xs"
                >
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-rose-900 dark:text-rose-100">
                      {isId ? "Periksa Formulir Anda" : "Please Check Your Form"}
                    </p>
                    <p className="text-[11px] text-rose-700 dark:text-rose-300 font-light mt-0.5 leading-relaxed">
                      {errors.general ||
                        (isId
                          ? "Beberapa kolom wajib diisi dengan benar sebelum pesan dapat dikirim."
                          : "Please correct the highlighted fields before sending.")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onClearError("general")}
                    className="p-1 rounded-lg text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-200 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    aria-label="Tutup pesan"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Honeypot trap field (hidden from humans, catches automated bots & scrapers) */}
            <div
              className="opacity-0 absolute -z-50 select-none pointer-events-none w-0 h-0 overflow-hidden"
              aria-hidden="true"
              tabIndex={-1}
            >
              <label htmlFor="website_hp">Leave this empty</label>
              <input
                id="website_hp"
                type="text"
                name="website_hp"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {/* Project Type Underline Tab Selector */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                <Trans>{t.contactPage.scopeLabel}</Trans>
              </label>
              <div className="flex items-center gap-2 sm:gap-5 overflow-x-auto max-w-full scrollbar-none border-b border-stone-200/80 dark:border-[#2E2A27] pb-px">
                {projectTypes.map((type) => {
                  const isSelected = selectedType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`relative pb-2.5 pt-1 px-1 sm:px-2 text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                        isSelected
                          ? "text-zinc-900 dark:text-white font-semibold"
                          : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                      }`}
                    >
                      <span>{type}</span>
                      {isSelected && (
                        <motion.div
                          layoutId="contact-project-type-underline"
                          transition={{ type: "spring", stiffness: 450, damping: 35 }}
                          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C29B72] dark:bg-[#e9bf93] rounded-full shadow-[0_0_10px_rgba(194,155,114,0.4)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name & Email 2-Column Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                  <Trans>{t.contactPage.nameLabel}</Trans>{" "}
                  <span className="text-[#8f663c] dark:text-[#e9bf93]">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) onClearError("name");
                  }}
                  placeholder={t.contactPage.namePlaceholder}
                  disabled={isPending}
                  className={cn(
                    "w-full h-10 px-3 rounded-xl bg-stone-50 dark:bg-[#141211]/60 border text-xs text-[#1e1b19] dark:text-[#F5F2EB] placeholder:text-stone-400 transition-all disabled:opacity-50",
                    errors.name
                      ? "border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/20 focus:outline-hidden"
                      : "border-stone-200 dark:border-[#2E2A27] focus:outline-hidden focus:border-[#C29B72] focus:ring-1 focus:ring-[#C29B72]/20"
                  )}
                />
                {errors.name && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[11px] text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1.5 mt-1"
                  >
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{errors.name}</span>
                  </motion.p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                  <Trans>{t.contactPage.emailLabel}</Trans>{" "}
                  <span className="text-[#8f663c] dark:text-[#e9bf93]">*</span>
                </label>
                <input
                  type="email"
                  required
                  maxLength={100}
                  value={senderEmail}
                  onChange={(e) => {
                    setSenderEmail(e.target.value);
                    if (errors.email) onClearError("email");
                  }}
                  placeholder={t.contactPage.emailPlaceholder}
                  disabled={isPending}
                  className={cn(
                    "w-full h-10 px-3 rounded-xl bg-stone-50 dark:bg-[#141211]/60 border text-xs text-[#1e1b19] dark:text-[#F5F2EB] placeholder:text-stone-400 transition-all disabled:opacity-50",
                    errors.email
                      ? "border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/20 focus:outline-hidden"
                      : "border-stone-200 dark:border-[#2E2A27] focus:outline-hidden focus:border-[#C29B72] focus:ring-1 focus:ring-[#C29B72]/20"
                  )}
                />
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[11px] text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1.5 mt-1"
                  >
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{errors.email}</span>
                  </motion.p>
                )}
              </div>
            </div>

            {/* Custom Subject (Mandatory) */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                <Trans>{t.contactPage.topicLabel}</Trans>{" "}
                <span className="text-[#8f663c] dark:text-[#e9bf93]">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={customSubject}
                onChange={(e) => {
                  setCustomSubject(e.target.value);
                  if (errors.subject) onClearError("subject");
                }}
                placeholder={t.contactPage.topicPlaceholder}
                disabled={isPending}
                className={cn(
                  "w-full h-10 px-3 rounded-xl bg-stone-50 dark:bg-[#141211]/60 border text-xs text-[#1e1b19] dark:text-[#F5F2EB] placeholder:text-stone-400 transition-all disabled:opacity-50",
                  errors.subject
                    ? "border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/20 focus:outline-hidden"
                    : "border-stone-200 dark:border-[#2E2A27] focus:outline-hidden focus:border-[#C29B72] focus:ring-1 focus:ring-[#C29B72]/20"
                )}
              />
              {errors.subject && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[11px] text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1.5 mt-1"
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.subject}</span>
                </motion.p>
              )}
            </div>

            {/* Message */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                <Trans>{t.contactPage.messageLabel}</Trans>{" "}
                <span className="text-[#8f663c] dark:text-[#e9bf93]">*</span>
              </label>
              <textarea
                required
                rows={5}
                maxLength={3000}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) onClearError("message");
                }}
                placeholder={t.contactPage.messagePlaceholder}
                disabled={isPending}
                className={cn(
                  "w-full p-3 rounded-xl bg-stone-50 dark:bg-[#141211]/60 border text-xs text-[#1e1b19] dark:text-[#F5F2EB] placeholder:text-stone-400 transition-all resize-y disabled:opacity-50",
                  errors.message
                    ? "border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/20 focus:outline-hidden"
                    : "border-stone-200 dark:border-[#2E2A27] focus:outline-hidden focus:border-[#C29B72] focus:ring-1 focus:ring-[#C29B72]/20"
                )}
              />
              <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono px-0.5">
                <span>{isId ? "Min. 3 kata & 15 karakter" : "Min. 3 words & 15 characters"}</span>
                <span>{message.length} / 3000</span>
              </div>
              {errors.message && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[11px] text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1.5 mt-1"
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.message}</span>
                </motion.p>
              )}
            </div>

            {/* Submit Row */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="submit"
                disabled={isPending}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs transition-all shadow-sm shadow-[#C29B72]/25 disabled:opacity-50 cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span><Trans>{t.contactPage.submittingBtn}</Trans></span>
                  </>
                ) : (
                  <>
                    <span><Trans>{t.contactPage.submitBtn}</Trans></span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              {isPending ? (
                <span className="text-[11px] text-[#C29B72] dark:text-[#e9bf93] font-medium flex items-center gap-1.5 animate-pulse">
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  {isId
                    ? "Memverifikasi keamanan & menghubungi server..."
                    : "Verifying security & contacting server..."}
                </span>
              ) : (
                <span className="text-[11px] text-zinc-400 font-light">
                  {isId ? "Pesan terkirim langsung ke inbox pribadi saya." : "Delivered directly to my operational inbox."}
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </ScrollReveal>
  );
}

"use client";

import { motion } from "motion/react";
import { Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage, Trans } from "@/context/LanguageContext";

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
}: ContactFormProps) {
  const { t } = useLanguage();

  return (
    <ScrollReveal
      direction="up"
      distance={20}
      delay={120}
      className="lg:col-span-7"
    >
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#1C1917]/80 border border-stone-200/80 dark:border-[#2E2A27] shadow-xs backdrop-blur-xl">
        {isSubmitted ? (
          /* Minimalist Clean Success State */
          <div className="py-12 px-2 text-center space-y-4 animate-in fade-in duration-200">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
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
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="text-xs font-semibold text-[#8f663c] dark:text-[#e9bf93] hover:underline cursor-pointer"
              >
                <Trans>{t.contactPage.sendAnother}</Trans> →
              </button>
            </div>
          </div>
        ) : (
          /* Clean Form */
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <div>
              <h3 className="font-geist text-base font-bold text-zinc-900 dark:text-white mb-1">
                <Trans>{t.contactPage.formTitle}</Trans>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-light">
                <Trans>{t.contactPage.formDesc}</Trans>
              </p>
            </div>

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
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.contactPage.namePlaceholder}
                  disabled={isPending}
                  className="w-full h-10 px-3 rounded-xl bg-stone-50 dark:bg-[#141211]/60 border border-stone-200 dark:border-[#2E2A27] text-xs text-[#1e1b19] dark:text-[#F5F2EB] placeholder:text-stone-400 focus:outline-hidden focus:border-[#C29B72] focus:ring-1 focus:ring-[#C29B72]/20 transition-all disabled:opacity-50"
                />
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
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder={t.contactPage.emailPlaceholder}
                  disabled={isPending}
                  className="w-full h-10 px-3 rounded-xl bg-stone-50 dark:bg-[#141211]/60 border border-stone-200 dark:border-[#2E2A27] text-xs text-[#1e1b19] dark:text-[#F5F2EB] placeholder:text-stone-400 focus:outline-hidden focus:border-[#C29B72] focus:ring-1 focus:ring-[#C29B72]/20 transition-all disabled:opacity-50"
                />
              </div>
            </div>

            {/* Custom Subject (Optional) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                  <Trans>{t.contactPage.topicLabel}</Trans>
                </label>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {isId ? "(Opsional)" : "(Optional)"}
                </span>
              </div>
              <input
                type="text"
                maxLength={120}
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder={t.contactPage.topicPlaceholder}
                disabled={isPending}
                className="w-full h-10 px-3 rounded-xl bg-stone-50 dark:bg-[#141211]/60 border border-stone-200 dark:border-[#2E2A27] text-xs text-[#1e1b19] dark:text-[#F5F2EB] placeholder:text-stone-400 focus:outline-hidden focus:border-[#C29B72] focus:ring-1 focus:ring-[#C29B72]/20 transition-all disabled:opacity-50"
              />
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
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.contactPage.messagePlaceholder}
                disabled={isPending}
                className="w-full p-3 rounded-xl bg-stone-50 dark:bg-[#141211]/60 border border-stone-200 dark:border-[#2E2A27] text-xs text-[#1e1b19] dark:text-[#F5F2EB] placeholder:text-stone-400 focus:outline-hidden focus:border-[#C29B72] focus:ring-1 focus:ring-[#C29B72]/20 transition-all resize-y disabled:opacity-50"
              />
              <div className="flex items-center justify-between text-[10px] text-zinc-400 font-mono px-0.5">
                <span>{isId ? "Min. 3 kata & 15 karakter" : "Min. 3 words & 15 characters"}</span>
                <span>{message.length} / 3000</span>
              </div>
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

              <span className="text-[11px] text-zinc-400 font-light">
                {isId ? "Pesan terkirim langsung ke inbox pribadi saya." : "Delivered directly to my operational inbox."}
              </span>
            </div>
          </form>
        )}
      </div>
    </ScrollReveal>
  );
}

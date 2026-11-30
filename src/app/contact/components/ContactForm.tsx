"use client";

import React, { useMemo } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Loader2, AlertCircle, Check, ArrowRight } from "lucide-react";
import { GsapReveal } from "@/components/ui/GsapReveal";
import {
  TurnstileWidget,
  type TurnstileWidgetRef,
} from "@/app/admin/login/components/TurnstileWidget";
import type { ContactTopicItem, ContactFormErrors } from "../types";
import { ContactFormSuccess } from "./ContactFormSuccess";

export type { ContactFormErrors };

interface ContactFormProps {
  name: string;
  setName: (v: string) => void;
  senderEmail: string;
  setSenderEmail: (v: string) => void;
  selectedTopic: string;
  setSelectedTopic: (v: string) => void;
  topics: ContactTopicItem[];
  company: string;
  setCompany: (v: string) => void;
  customSubject: string;
  setCustomSubject: (v: string) => void;
  message: string;
  setMessage: (v: string) => void;
  honeypot: string;
  setHoneypot: (v: string) => void;
  turnstileRef?: React.RefObject<TurnstileWidgetRef | null>;
  onTurnstileTokenChange?: (token: string | null) => void;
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
  selectedTopic,
  setSelectedTopic,
  topics,
  company,
  setCompany,
  customSubject,
  setCustomSubject,
  message,
  setMessage,
  honeypot,
  setHoneypot,
  turnstileRef,
  onTurnstileTokenChange,
  isPending,
  isSubmitted,
  setIsSubmitted,
  lastSubmittedName,
  onSubmit,
  isId,
  errors,
  onClearError,
}: ContactFormProps) {
  const prefersReduced = useReducedMotion();

  const activeTopicItem = useMemo(
    () => topics.find((t) => t.label === selectedTopic) || topics[0],
    [topics, selectedTopic]
  );

  const inputBaseClass =
    "w-full min-h-[44px] px-3.5 py-2.5 bg-white/85 dark:bg-[#0b111e]/90 border rounded-xl text-xs sm:text-sm font-sans text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/25 transition-colors";

  return (
    <GsapReveal delay={0.12} yOffset={16} duration={0.58} className="lg:col-span-7 w-full">
      <div
        id="contact-form-container"
        className="bg-white/88 dark:bg-[#0e1525]/88 backdrop-blur-md border border-slate-900/12 dark:border-white/12 p-6 sm:p-8 rounded-2xl flex flex-col gap-6 w-full shadow-[0_18px_50px_-24px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_50px_-24px_rgba(0,0,0,0.65)]"
      >
        <div className="flex flex-col gap-1.5 border-b border-slate-900/10 dark:border-white/10 pb-5">
          <span className="font-geist text-[11px] uppercase tracking-wider text-sky-700 dark:text-sky-400 font-semibold">
            {isId ? "Formulir Inisiasi" : "Direct Dispatch"}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold font-geist tracking-tight text-slate-900 dark:text-white">
            {isId ? "Kirim Pesan Langsung" : "Start a Conversation"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans leading-relaxed">
            {isId
              ? "Pilih fokus topik dan sertakan konteks kebutuhan Anda agar diskusi awal langsung terarah."
              : "Pick a discussion focus and share your project or role context for a direct response."}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {isSubmitted ? (
            <motion.div
              key="contact-form-success"
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <ContactFormSuccess
                lastSubmittedName={lastSubmittedName}
                selectedTopic={selectedTopic}
                onReset={() => setIsSubmitted(false)}
                isId={isId}
              />
            </motion.div>
          ) : (
            <motion.form
              key="contact-form-fields"
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={onSubmit}
              className="flex flex-col gap-5 sm:gap-6"
              noValidate
            >
              {/* Honeypot Anti-Spam Field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website_hp_contact">Leave this blank</label>
                <input
                  id="website_hp_contact"
                  type="text"
                  name="website_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {errors.general && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errors.general}</span>
                </div>
              )}

              {/* 1. Animated Topic Focus Pills */}
              <div className="flex flex-col gap-2.5">
                <span className="font-sans text-xs sm:text-sm font-medium text-slate-900 dark:text-white">
                  {isId ? "Fokus Topik" : "Discussion Focus"}{" "}
                  <span className="text-red-600 dark:text-red-400 font-bold" aria-hidden="true">
                    *
                  </span>
                </span>

                <LayoutGroup id="contact-topic-chips">
                  <div
                    role="radiogroup"
                    aria-label={isId ? "Pilihan Topik Diskusi" : "Discussion Topic Options"}
                    className="flex flex-wrap gap-2"
                  >
                    {topics.map((t) => {
                      const isSelected = selectedTopic === t.label;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => {
                            setSelectedTopic(t.label);
                            onClearError("subject");
                          }}
                          className={`relative min-h-[44px] px-3.5 py-2 rounded-full text-xs font-geist font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                            isSelected
                              ? "text-white dark:text-slate-900 font-semibold"
                              : "bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-500 dark:hover:border-slate-500 hover:text-slate-900 dark:hover:text-white"
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="contact-topic-active-pill"
                              transition={
                                prefersReduced
                                  ? { duration: 0 }
                                  : { type: "spring", stiffness: 420, damping: 34 }
                              }
                              className="absolute inset-0 rounded-full bg-slate-900 dark:bg-white shadow-xs"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            {isSelected && (
                              <Check
                                className="w-3.5 h-3.5 text-sky-400 dark:text-sky-600 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span>{t.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>

                <AnimatePresence mode="wait">
                  {activeTopicItem?.description && (
                    <motion.p
                      key={activeTopicItem.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: prefersReduced ? 0 : 0.16 }}
                      className="text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed"
                    >
                      {activeTopicItem.description}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* 2. Sender Identification Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="full-name"
                    className="font-sans text-xs sm:text-sm font-medium text-slate-900 dark:text-white"
                  >
                    {isId ? "Nama Lengkap" : "Full Name"}{" "}
                    <span className="text-red-600 dark:text-red-400 font-bold" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="full-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={name}
                    aria-invalid={errors.name ? "true" : undefined}
                    aria-describedby={errors.name ? "full-name-error" : undefined}
                    onChange={(e) => {
                      setName(e.target.value);
                      onClearError("name");
                    }}
                    placeholder={isId ? "Nama Anda" : "Your full name"}
                    className={`${inputBaseClass} ${
                      errors.name
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 dark:border-slate-700 focus:border-sky-600 dark:focus:border-sky-400"
                    }`}
                    required
                  />
                  {errors.name && (
                    <span
                      id="full-name-error"
                      role="alert"
                      className="text-red-600 dark:text-red-400 text-xs font-sans mt-0.5 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="work-email"
                    className="font-sans text-xs sm:text-sm font-medium text-slate-900 dark:text-white"
                  >
                    {isId ? "Email Kontak" : "Work Email"}{" "}
                    <span className="text-red-600 dark:text-red-400 font-bold" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="work-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={senderEmail}
                    aria-invalid={errors.email ? "true" : undefined}
                    aria-describedby={errors.email ? "work-email-error" : undefined}
                    onChange={(e) => {
                      setSenderEmail(e.target.value);
                      onClearError("email");
                    }}
                    placeholder={isId ? "nama@perusahaan.com" : "name@company.com"}
                    className={`${inputBaseClass} ${
                      errors.email
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 dark:border-slate-700 focus:border-sky-600 dark:focus:border-sky-400"
                    }`}
                    required
                  />
                  {errors.email && (
                    <span
                      id="work-email-error"
                      role="alert"
                      className="text-red-600 dark:text-red-400 text-xs font-sans mt-0.5 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              {/* 3. Organization & Subject Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="company-org"
                    className="font-sans text-xs sm:text-sm font-medium text-slate-900 dark:text-white"
                  >
                    {isId ? "Organisasi / Tim" : "Organization / Team"}{" "}
                    <span className="text-slate-500 dark:text-slate-400 font-normal text-xs">
                      ({isId ? "Opsional" : "Optional"})
                    </span>
                  </label>
                  <input
                    id="company-org"
                    type="text"
                    name="company"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={
                      isId
                        ? "Perusahaan, startup, atau agensi"
                        : "Company, startup, or agency"
                    }
                    className={`${inputBaseClass} border-slate-300 dark:border-slate-700 focus:border-sky-600 dark:focus:border-sky-400`}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="custom-subject"
                    className="font-sans text-xs sm:text-sm font-medium text-slate-900 dark:text-white"
                  >
                    {isId ? "Ringkasan Subjek" : "Subject Brief"}{" "}
                    <span className="text-red-600 dark:text-red-400 font-bold" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="custom-subject"
                    type="text"
                    name="customSubject"
                    value={customSubject}
                    aria-invalid={errors.subject ? "true" : undefined}
                    aria-describedby={errors.subject ? "custom-subject-error" : undefined}
                    onChange={(e) => {
                      setCustomSubject(e.target.value);
                      onClearError("subject");
                    }}
                    placeholder={
                      isId
                        ? "Contoh: Posisi Backend / Sistem ERP"
                        : "e.g. Backend Role / Store ERP System"
                    }
                    className={`${inputBaseClass} ${
                      errors.subject
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 dark:border-slate-700 focus:border-sky-600 dark:focus:border-sky-400"
                    }`}
                    required
                  />
                  {errors.subject && (
                    <span
                      id="custom-subject-error"
                      role="alert"
                      className="text-red-600 dark:text-red-400 text-xs font-sans mt-0.5 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.subject}
                    </span>
                  )}
                </div>
              </div>

              {/* 4. Message Content Field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="message-content"
                    className="font-sans text-xs sm:text-sm font-medium text-slate-900 dark:text-white"
                  >
                    {isId ? "Konteks & Kebutuhan" : "Scope & Context"}{" "}
                    <span className="text-red-600 dark:text-red-400 font-bold" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      message.length > 1400
                        ? "text-red-600 dark:text-red-400 font-semibold"
                        : message.length > 1000
                        ? "text-amber-600 dark:text-amber-400 font-medium"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                    aria-live="polite"
                  >
                    {message.length} / 1500
                  </span>
                </div>
                <textarea
                  id="message-content"
                  name="message"
                  rows={5}
                  maxLength={1500}
                  value={message}
                  aria-invalid={errors.message ? "true" : undefined}
                  aria-describedby={errors.message ? "message-content-error" : undefined}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    onClearError("message");
                  }}
                  placeholder={
                    isId
                      ? "Tuliskan ringkasan peran atau proyek, target timeline, serta masalah teknis yang ingin dibahas."
                      : "Share the project or role summary, expected timeline, and key technical goals."
                  }
                  className={`${inputBaseClass} resize-y min-h-[132px] ${
                    errors.message
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 dark:border-slate-700 focus:border-sky-600 dark:focus:border-sky-400"
                  }`}
                  required
                />
                {errors.message && (
                  <span
                    id="message-content-error"
                    role="alert"
                    className="text-red-600 dark:text-red-400 text-xs font-sans mt-0.5 flex items-center gap-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.message}
                  </span>
                )}
              </div>

              {/* 5. Cloudflare Turnstile Anti-Bot Verification */}
              <TurnstileWidget
                ref={turnstileRef}
                onTokenChange={onTurnstileTokenChange}
                className="items-start sm:items-end"
              />

              {/* 6. Submit Action Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-900/10 dark:border-white/10">
                <span className="font-sans text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isId
                    ? "Pesan diteruskan langsung ke kotak masuk pengembang."
                    : "Delivered straight to the developer inbox."}
                </span>

                <button
                  type="submit"
                  disabled={isPending}
                  aria-busy={isPending}
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-geist text-xs sm:text-sm font-semibold hover:opacity-92 active:scale-[0.99] transition-all shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] motion-reduce:transition-none motion-reduce:active:scale-100 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{isId ? "Mengirim..." : "Sending..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{isId ? "Kirim Pesan" : "Send Message"}</span>
                      <ArrowRight
                        className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </GsapReveal>
  );
}

export default ContactForm;

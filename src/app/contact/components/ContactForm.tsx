"use client";

import React, { useMemo } from "react";
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { CustomSelect, type SelectOption } from "@/components/ui/Select";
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
  isPending,
  isSubmitted,
  setIsSubmitted,
  lastSubmittedName,
  onSubmit,
  isId,
  errors,
  onClearError,
}: ContactFormProps) {
  const topicOptions: SelectOption[] = useMemo(
    () =>
      topics.map((t) => ({
        value: t.label,
        label: t.label,
        description: t.description,
      })),
    [topics]
  );

  return (
    <div
      id="contact-form-container"
      className="lg:col-span-7 bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-8 rounded-xl flex flex-col gap-6 w-full"
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="text-xl sm:text-2xl font-bold font-sans tracking-tight text-mono-text-primary">
          {isId ? "Kirim Pesan Langsung" : "Send Direct Message"}
        </h2>
        <p className="text-xs sm:text-sm text-mono-text-secondary font-sans leading-relaxed">
          {isId
            ? "Gunakan formulir ini untuk penawaran posisi kerja, inisiasi proyek sistem baru, atau penjajakan kolaborasi teknis."
            : "Use this form for career opportunities, new systems project initiation, or technical collaboration inquiries."}
        </p>
      </div>

      {isSubmitted ? (
        <ContactFormSuccess
          lastSubmittedName={lastSubmittedName}
          onReset={() => setIsSubmitted(false)}
          isId={isId}
        />
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-5 sm:gap-6" noValidate>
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
            <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errors.general}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="font-sans text-xs sm:text-sm font-medium text-mono-text-primary flex items-center justify-between">
              <span>
                {isId ? "Topik Diskusi Utama" : "Main Discussion Topic"}{" "}
                <span className="text-red-500 font-bold">*</span>
              </span>
            </label>
            <CustomSelect
              name="topic"
              value={selectedTopic}
              onChange={(val) => {
                setSelectedTopic(val);
                onClearError("subject");
              }}
              options={topicOptions}
              placeholder={isId ? "Pilih topik diskusi..." : "Select discussion topic..."}
              variant="monochrome"
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="full-name"
                className="font-sans text-xs sm:text-sm font-medium text-mono-text-primary flex items-center justify-between"
              >
                <span>
                  {isId ? "Nama Lengkap" : "Full Name"}{" "}
                  <span className="text-red-500 font-bold">*</span>
                </span>
              </label>
              <input
                id="full-name"
                type="text"
                name="name"
                value={name}
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={errors.name ? "full-name-error" : undefined}
                onChange={(e) => {
                  setName(e.target.value);
                  onClearError("name");
                }}
                placeholder={isId ? "Contoh: Raden Adityawarman" : "e.g. Raden Adityawarman"}
                className={`w-full px-3.5 py-2.5 bg-mono-surface border rounded-lg text-xs sm:text-sm font-sans text-mono-text-primary placeholder:text-mono-text-muted/60 focus:outline-none focus:ring-1 transition-all ${
                  errors.name
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-mono-border-subtle focus:border-slate-900 dark:focus:border-white focus:ring-slate-900 dark:focus:ring-white"
                }`}
                required
              />
              {errors.name && (
                <span
                  id="full-name-error"
                  role="alert"
                  className="text-red-500 text-xs font-sans mt-0.5 flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.name}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="work-email"
                className="font-sans text-xs sm:text-sm font-medium text-mono-text-primary flex items-center justify-between"
              >
                <span>
                  {isId ? "Email Kerja / Profesional" : "Work / Professional Email"}{" "}
                  <span className="text-red-500 font-bold">*</span>
                </span>
              </label>
              <input
                id="work-email"
                type="email"
                name="email"
                value={senderEmail}
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={errors.email ? "work-email-error" : undefined}
                onChange={(e) => {
                  setSenderEmail(e.target.value);
                  onClearError("email");
                }}
                placeholder={isId ? "nama@perusahaan.com" : "name@company.com"}
                className={`w-full px-3.5 py-2.5 bg-mono-surface border rounded-lg text-xs sm:text-sm font-sans text-mono-text-primary placeholder:text-mono-text-muted/60 focus:outline-none focus:ring-1 transition-all ${
                  errors.email
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-mono-border-subtle focus:border-slate-900 dark:focus:border-white focus:ring-slate-900 dark:focus:ring-white"
                }`}
                required
              />
              {errors.email && (
                <span
                  id="work-email-error"
                  role="alert"
                  className="text-red-500 text-xs font-sans mt-0.5 flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.email}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="company-org"
                className="font-sans text-xs sm:text-sm font-medium text-mono-text-primary"
              >
                {isId ? "Organisasi / Perusahaan" : "Company / Organization"}{" "}
                <span className="text-mono-text-muted font-normal text-xs">
                  ({isId ? "Opsional" : "Optional"})
                </span>
              </label>
              <input
                id="company-org"
                type="text"
                name="company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder={isId ? "misal: PT Solusi Digital atau Startup / Agensi" : "e.g. PT Solusi Digital, Startup, or Agency"}
                className="w-full px-3.5 py-2.5 bg-mono-surface border border-mono-border-subtle rounded-lg text-xs sm:text-sm font-sans text-mono-text-primary placeholder:text-mono-text-muted/60 focus:outline-none focus:ring-1 focus:border-slate-900 dark:focus:border-white focus:ring-slate-900 dark:focus:ring-white transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="custom-subject"
                className="font-sans text-xs sm:text-sm font-medium text-mono-text-primary flex items-center justify-between"
              >
                <span>
                  {isId ? "Subjek Spesifik" : "Subject Brief"}{" "}
                  <span className="text-red-500 font-bold">*</span>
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
                    ? "misal: Penawaran Full-time Backend / Pengembangan Web ERP Toko"
                    : "e.g. Full-time Backend Offer / Store ERP Development"
                }
                className={`w-full px-3.5 py-2.5 bg-mono-surface border rounded-lg text-xs sm:text-sm font-sans text-mono-text-primary placeholder:text-mono-text-muted/60 focus:outline-none focus:ring-1 transition-all ${
                  errors.subject
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-mono-border-subtle focus:border-slate-900 dark:focus:border-white focus:ring-slate-900 dark:focus:ring-white"
                }`}
                required
              />
              {errors.subject && (
                <span
                  id="custom-subject-error"
                  role="alert"
                  className="text-red-500 text-xs font-sans mt-0.5 flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.subject}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="message-content"
                className="font-sans text-xs sm:text-sm font-medium text-mono-text-primary"
              >
                {isId ? "Pesan & Rincian Kebutuhan" : "Message & Project Scope"}{" "}
                <span className="text-red-500 font-bold">*</span>
              </label>
              <span
                className={`font-sans text-[11px] ${
                  message.length > 1400
                    ? "text-red-500 font-semibold"
                    : message.length > 1000
                    ? "text-amber-500 font-medium"
                    : "text-mono-text-muted"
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
                  ? "Jelaskan konteks kebutuhan Anda: ringkasan proyek/peran, target timeline pengerjaan, ekspektasi fungsional, atau tantangan teknis yang ingin diselesaikan."
                  : "Detail the context of your inquiry: project/role overview, target timeline, functional expectations, or technical challenges to solve."
              }
              className={`w-full px-3.5 py-2.5 bg-mono-surface border rounded-lg text-xs sm:text-sm font-sans text-mono-text-primary placeholder:text-mono-text-muted/60 focus:outline-none focus:ring-1 transition-all resize-y ${
                errors.message
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-mono-border-subtle focus:border-slate-900 dark:focus:border-white focus:ring-slate-900 dark:focus:ring-white"
              }`}
              required
            />
            {errors.message && (
              <span
                id="message-content-error"
                role="alert"
                className="text-red-500 text-xs font-sans mt-0.5 flex items-center gap-1"
              >
                <AlertCircle className="w-3 h-3 shrink-0" />
                {errors.message}
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-mono-border-subtle/80">
            <div className="flex items-center gap-2 text-mono-text-muted">
              <ShieldCheck className="w-4 h-4 shrink-0 text-mono-text-muted" />
              <span className="font-sans text-xs leading-tight">
                {isId
                  ? "Pesan tersimpan aman di database dan langsung diteruskan ke email pengembang."
                  : "Messages are stored securely in database and routed directly to developer email."}
              </span>
            </div>

            <button
              type="submit"
              disabled={isPending}
              aria-busy={isPending}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-sans text-xs sm:text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isId ? "Mengirimkan..." : "Sending..."}</span>
                </>
              ) : (
                <span>{isId ? "Kirim Pesan" : "Send Message"}</span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default ContactForm;

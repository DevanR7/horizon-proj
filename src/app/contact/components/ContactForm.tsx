"use client";

import React from "react";
import { Check, ArrowUpRight, Loader2, ShieldCheck, AlertCircle, RefreshCw } from "lucide-react";
import type { ContactTopicItem } from "../constants";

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
            ? "Gunakan formulir ini untuk perkenalan peran, kebutuhan audit arsitektur, atau proposal kemitraan engineering."
            : "Use this form for role introductions, architectural audits, or engineering collaboration proposals."}
        </p>
      </div>

      {isSubmitted ? (
        <div className="p-6 rounded-xl bg-mono-surface border border-mono-border-subtle flex flex-col gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <Check className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="flex flex-col min-w-0">
              <h3 className="text-base font-bold font-sans text-mono-text-primary">
                {isId ? "Pesan Berhasil Terkirim" : "Message Successfully Sent"}
              </h3>
              <p className="font-mono text-xs text-mono-text-muted">
                {isId
                  ? "Terkirim ke prioritas inbox pengembang"
                  : "Routed directly to priority inbox"}
              </p>
            </div>
          </div>

          <p className="text-sm text-mono-text-secondary leading-relaxed font-sans">
            {isId ? (
              <>
                Terima kasih,{" "}
                <span className="font-semibold text-mono-text-primary">
                  {lastSubmittedName || "Rekan"}
                </span>
                . Pesan dan rincian kebutuhan Anda telah tersimpan secara aman di database.
                Tanggapan formal akan disampaikan dalam kurun waktu kurang dari 24 jam kerja.
              </>
            ) : (
              <>
                Thank you,{" "}
                <span className="font-semibold text-mono-text-primary">
                  {lastSubmittedName || "Colleague"}
                </span>
                . Your inquiry has been securely stored in our systems. A structured response will
                be provided within 24 business hours.
              </>
            )}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setIsSubmitted(false)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-mono-surface-muted border border-mono-border-subtle hover:border-mono-border-hover text-mono-text-primary text-xs sm:text-sm font-medium transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-mono-text-muted" />
              <span>{isId ? "Kirim Pesan Lainnya" : "Send Another Message"}</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-5 sm:gap-6" noValidate>
          {/* Honeypot field (hidden from legitimate users) */}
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

          {/* General form error notice if present */}
          {errors.general && (
            <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-2.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errors.general}</span>
            </div>
          )}

          {/* 1. Topik Diskusi Utama (Radio Tiles / Pills) */}
          <div className="flex flex-col gap-2">
            <label className="font-mono text-xs text-mono-text-muted uppercase tracking-wider">
              {isId ? "Topik Diskusi Utama" : "Main Discussion Topic"}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup">
              {topics.map((t) => {
                const isSelected = selectedTopic === t.id || selectedTopic === t.label;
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
                    className={`px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-sans transition-all flex items-center justify-between text-left cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border border-slate-900 dark:border-white font-medium shadow-xs"
                        : "bg-mono-surface text-mono-text-secondary hover:text-mono-text-primary border border-mono-border-subtle hover:border-mono-border-hover"
                    }`}
                  >
                    <span className="truncate pr-2">{t.label}</span>
                    <Check
                      className={`w-4 h-4 shrink-0 transition-opacity ${
                        isSelected ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Grid: Nama Lengkap & Email Profesional */}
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
                <span className="text-red-500 text-xs font-sans mt-0.5 flex items-center gap-1">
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
                <span className="text-red-500 text-xs font-sans mt-0.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.email}
                </span>
              )}
            </div>
          </div>

          {/* 3. Organisasi / Perusahaan & Subjek Spesifik */}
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
                placeholder={isId ? "misal: Tech Co. atau Private Equity" : "e.g. Acme Tech or Venture Fund"}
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
                onChange={(e) => {
                  setCustomSubject(e.target.value);
                  onClearError("subject");
                }}
                placeholder={
                  isId
                    ? "misal: Diskusi Arsitektur Multi-Tenant"
                    : "e.g. Distributed Systems Architecture Inquiry"
                }
                className={`w-full px-3.5 py-2.5 bg-mono-surface border rounded-lg text-xs sm:text-sm font-sans text-mono-text-primary placeholder:text-mono-text-muted/60 focus:outline-none focus:ring-1 transition-all ${
                  errors.subject
                    ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                    : "border-mono-border-subtle focus:border-slate-900 dark:focus:border-white focus:ring-slate-900 dark:focus:ring-white"
                }`}
                required
              />
              {errors.subject && (
                <span className="text-red-500 text-xs font-sans mt-0.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.subject}
                </span>
              )}
            </div>
          </div>

          {/* 4. Pesan & Rincian Kebutuhan */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="message-content"
              className="font-sans text-xs sm:text-sm font-medium text-mono-text-primary flex items-center justify-between"
            >
              <span>
                {isId ? "Pesan & Rincian Kebutuhan" : "Message & Project Scope"}{" "}
                <span className="text-red-500 font-bold">*</span>
              </span>
            </label>
            <textarea
              id="message-content"
              name="message"
              rows={5}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                onClearError("message");
              }}
              placeholder={
                isId
                  ? "Jelaskan ruang lingkup proyek, target waktu pengerjaan, tantangan teknis, atau penawaran peran spesifik..."
                  : "Detail the engagement scope, technical challenges, estimated timeline, or specific role requirements..."
              }
              className={`w-full px-3.5 py-2.5 bg-mono-surface border rounded-lg text-xs sm:text-sm font-sans text-mono-text-primary placeholder:text-mono-text-muted/60 focus:outline-none focus:ring-1 transition-all resize-y ${
                errors.message
                  ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                  : "border-mono-border-subtle focus:border-slate-900 dark:focus:border-white focus:ring-slate-900 dark:focus:ring-white"
              }`}
              required
            />
            {errors.message && (
              <span className="text-red-500 text-xs font-sans mt-0.5 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                {errors.message}
              </span>
            )}
          </div>

          {/* 5. Footer Bar: Privacy Reassurance + Submit Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-mono-border-subtle/80">
            <div className="flex items-center gap-2 text-mono-text-muted">
              <ShieldCheck className="w-4 h-4 shrink-0 text-mono-text-muted" />
              <span className="font-mono text-[11px] leading-tight">
                {isId
                  ? "Pesan dikirim langsung ke kotak masuk prioritas tanpa perantara data pihak ketiga."
                  : "Messages routed directly to priority inbox without 3rd-party tracking."}
              </span>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-sans text-xs sm:text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isId ? "Mengirimkan..." : "Sending..."}</span>
                </>
              ) : (
                <>
                  <span>{isId ? "Kirim Pesan" : "Send Message"}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default ContactForm;

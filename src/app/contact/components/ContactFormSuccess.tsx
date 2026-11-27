"use client";

import React from "react";
import { Check, RefreshCw } from "lucide-react";

interface ContactFormSuccessProps {
  lastSubmittedName: string;
  selectedTopic?: string;
  onReset: () => void;
  isId: boolean;
}

export function ContactFormSuccess({
  lastSubmittedName,
  selectedTopic,
  onReset,
  isId,
}: ContactFormSuccessProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="py-6 flex flex-col gap-5 text-left"
    >
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-full bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center shrink-0">
          <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <h3 className="text-lg font-bold font-geist text-slate-900 dark:text-white">
            {isId ? "Pesan Berhasil Terkirim" : "Message Dispatched"}
          </h3>
          {selectedTopic && (
            <p className="font-sans font-medium text-xs text-sky-700 dark:text-sky-400">
              {selectedTopic}
            </p>
          )}
        </div>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans max-w-xl">
        {isId ? (
          <>
            Terima kasih,{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {lastSubmittedName || "Rekan"}
            </span>
            . Pesan Anda sudah tercatat dan diteruskan ke kotak masuk saya. Saya akan meninjau konteksnya dan memberi kabar kembali dalam kurun waktu kurang dari 24 jam kerja.
          </>
        ) : (
          <>
            Thank you,{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {lastSubmittedName || "there"}
            </span>
            . Your note is queued in my inbox. I will review the details and follow up within 24 business hours.
          </>
        )}
      </p>

      <div className="pt-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-slate-900/[0.04] dark:bg-white/[0.06] border border-slate-300 dark:border-slate-700 hover:border-slate-500 dark:hover:border-slate-500 text-slate-900 dark:text-white text-xs sm:text-sm font-geist font-medium transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" aria-hidden="true" />
          <span>{isId ? "Kirim Pesan Baru" : "Send Another Note"}</span>
        </button>
      </div>
    </div>
  );
}

export default ContactFormSuccess;

"use client";

import React from "react";
import { Check, RefreshCw } from "lucide-react";

interface ContactFormSuccessProps {
  lastSubmittedName: string;
  onReset: () => void;
  isId: boolean;
}

export function ContactFormSuccess({
  lastSubmittedName,
  onReset,
  isId,
}: ContactFormSuccessProps) {
  return (
    <div className="p-6 rounded-xl bg-mono-surface border border-mono-border-subtle flex flex-col gap-4 text-center sm:text-left">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
          <Check className="w-5 h-5 text-emerald-500" />
        </div>
        <div className="flex flex-col min-w-0">
          <h3 className="text-base font-bold font-sans text-mono-text-primary">
            {isId ? "Pesan Berhasil Terkirim" : "Message Successfully Sent"}
          </h3>
          <p className="font-sans text-xs text-mono-text-muted">
            {isId
              ? "Terkirim langsung ke email pengembang"
              : "Routed directly to developer email"}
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
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-mono-surface-muted border border-mono-border-subtle hover:border-mono-border-hover text-mono-text-primary text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-mono-text-muted" />
          <span>{isId ? "Kirim Pesan Lainnya" : "Send Another Message"}</span>
        </button>
      </div>
    </div>
  );
}

export default ContactFormSuccess;


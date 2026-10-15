"use client";

import React from "react";
import { Lock, ShieldCheck, Globe, FileCheck } from "lucide-react";

export interface CertificatesAuthenticityAuditProps {
  isId: boolean;
}

export function CertificatesAuthenticityAudit({
  isId,
}: CertificatesAuthenticityAuditProps) {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 bg-stone-100/60 dark:bg-[#100e0c]/80 border-t border-stone-200/80 dark:border-[#2E2A27]">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-[#8f663c] dark:text-[#e9bf93]">
            <Lock className="w-4 h-4" />
            <span className="font-mono text-xs uppercase tracking-widest font-semibold">
              {isId ? "Integritas Arsip & Protokol Audit" : "Archive Integrity & Audit Protocol"}
            </span>
          </div>
          <h2 className="font-geist text-2xl sm:text-3xl font-bold text-[#1e1b19] dark:text-white">
            {isId ? "Catatan Keaslian Dokumen & Validasi Kredensial" : "Authenticity Protocol & Verified Credentials Ledger"}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light max-w-3xl">
            {isId
              ? "Seluruh sertifikat, gelar profesi, dan lisensi kompetensi yang tertera dalam monograf ini dijamin keasliannya dan terdaftar secara resmi di registrar masing-masing lembaga penerbit. Bagi perekrut eksekutif, dewan kurator, atau mitra institusional yang membutuhkan verifikasi audit langsung, hash verifikasi dan salinan dokumen resmi dapat diakses melalui permintaan resmi."
              : "All certificates, professional credentials, and competency licenses documented in this folio are guaranteed authentic and registered with their respective issuing authorities. For executive recruiters and institutional partners requiring direct verification, audit files and certified copies are available upon request."}
          </p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 text-xs font-mono text-stone-600 dark:text-stone-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C29B72] dark:text-[#e9bf93]" />
              <span>{isId ? "Kriptografi SHA-256 Ledger" : "Cryptographic SHA-256 Ledger"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#C29B72] dark:text-[#e9bf93]" />
              <span>{isId ? "Registrar Internasional Aktif" : "Active Global Registrar"}</span>
            </div>
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#C29B72] dark:text-[#e9bf93]" />
              <span>{isId ? "Legalitas Dokumen Terverifikasi" : "Verified Document Authority"}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-[#181615] p-6 sm:p-7 rounded-2xl border border-stone-200/80 dark:border-[#2E2A27] flex flex-col gap-4 shadow-lg">
          <span className="font-mono text-xs uppercase tracking-widest text-stone-400 dark:text-stone-500 font-semibold">
            {isId ? "Akses Permintaan Dokumen" : "Official Verification Request"}
          </span>
          <p className="text-xs text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light">
            {isId
              ? "Dapatkan berkas transkrip lengkap, portofolio lampiran sertifikasi, dan surat rekomendasi dalam satu berkas PDF resmi terenkripsi."
              : "Obtain complete transcript files, authenticated credential attachments, and recommendation records in a certified encrypted format."}
          </p>
          <div className="flex justify-between items-center text-[10px] font-mono text-stone-400 pt-1 border-t border-stone-200/60 dark:border-[#2E2A27]">
            <span>{isId ? "Respon Resmi: < 24 Jam Kerja" : "Official Response: < 24 Hours"}</span>
            <span>FOLIO-SEC-V4</span>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Award, FileCheck, Plus } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  type PublicCertificationItem,
  type ProfileDTO,
  type CertificatesPublicClientProps,
} from "../types";
import { CertificatesHeroHeader } from "./CertificatesHeroHeader";
import { CertificatesSpotlight } from "./CertificatesSpotlight";
import { CertificateCard } from "./CertificateCard";
import { CertificatesAuthenticityAudit } from "./CertificatesAuthenticityAudit";
import { CertificateDetailModal } from "./CertificateDetailModal";

// Re-export types for backward compatibility
export type { PublicCertificationItem, ProfileDTO, CertificatesPublicClientProps };

export function CertificatesPublicClient({
  certifications,
  header,
}: CertificatesPublicClientProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  // State
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [previewCert, setPreviewCert] = useState<PublicCertificationItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Type Counts
  const typeCounts = useMemo(() => {
    return {
      ALL: certifications.length,
      CERTIFICATION: certifications.filter((c) => c.type === "CERTIFICATION").length,
      COURSE: certifications.filter((c) => c.type === "COURSE").length,
      BOOTCAMP: certifications.filter((c) => c.type === "BOOTCAMP").length,
      WORKSHOP: certifications.filter((c) => c.type === "WORKSHOP").length,
    };
  }, [certifications]);

  // Determine Spotlight Featured Certificate purely from DB (only if explicitly marked as featured)
  const spotlightCert = useMemo(() => {
    return certifications.find((c) => c.isFeatured) || null;
  }, [certifications]);

  // Extract unique categories dynamically from DB items
  const categories = useMemo(() => {
    const map = new Map<string, number>();
    certifications.forEach((c) => {
      const cat = c.category?.trim() || (isId ? "Kredensial Profesional" : "Professional Credential");
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [certifications, isId]);

  // Filtered gallery items
  const filteredCerts = useMemo(() => {
    return certifications.filter((cert) => {
      const matchesType =
        selectedType === "ALL" ||
        cert.type === selectedType;

      const matchesCategory =
        selectedCategory === "ALL" ||
        (cert.category?.trim().toLowerCase() === selectedCategory.toLowerCase()) ||
        (!cert.category && selectedCategory === (isId ? "Kredensial Profesional" : "Professional Credential"));

      const matchesSearch =
        !searchQuery.trim() ||
        cert.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.issuer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cert.skills && cert.skills.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (cert.credentialId && cert.credentialId.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesType && matchesCategory && matchesSearch;
    });
  }, [certifications, selectedType, selectedCategory, searchQuery, isId]);

  const handleCopy = useCallback((idStr: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(idStr);
      setCopiedId(idStr);
      setTimeout(() => setCopiedId(null), 2000);
    }
  }, []);

  // Header copy
  const pageTag = isId
    ? header?.tagId || header?.tag || "Registri Terkurasi // Folio 03"
    : header?.tag || "Curated Registry // Folio 03";

  const pageHeading = isId
    ? header?.headingId || header?.heading || "Sertifikasi, Kursus & Lisensi"
    : header?.heading || "Certifications, Courses & Credentials";

  const pageSubheading = isId
    ? header?.subheadingId ||
      header?.subheading ||
      "Manifestasi pembelajaran seumur hidup, rigor intelektual, riwayat kursus spesialis, dan penguasaan keahlian yang diaudit oleh institusi kredibel global dan nasional."
    : header?.subheading ||
      "A rigorous manifest of lifelong learning, architectural standards, verified domain mastery, and specialized courses audited by global and national institutions.";

  return (
    <div className="w-full text-[#1e1b19] dark:text-[#F5F2EB] selection:bg-[#C29B72]/30 selection:text-white">
      {/* 1. EDITORIAL TITLEPLATE SECTION */}
      <CertificatesHeroHeader
        pageTag={pageTag}
        pageHeading={pageHeading}
        pageSubheading={pageSubheading}
        certificationsCount={certifications.length}
        isId={isId}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        typeCounts={typeCounts}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={categories}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* EMPTY STATE (If no certifications in DB) */}
      {certifications.length === 0 ? (
        <section className="w-full px-4 sm:px-6 lg:px-10 max-w-3xl mx-auto py-16 sm:py-24 text-center">
          <div className="p-8 sm:p-12 rounded-3xl bg-white/80 dark:bg-[#181615] border border-stone-200/80 dark:border-[#2E2A27] shadow-xl flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-[#C29B72]/15 border border-[#C29B72]/30 flex items-center justify-center text-[#8f663c] dark:text-[#e9bf93] mb-5">
              <Award className="w-8 h-8" />
            </div>
            <h3 className="font-geist text-xl sm:text-2xl font-bold text-stone-900 dark:text-white mb-2">
              {isId ? "Belum Ada Data Sertifikasi" : "No Certifications Registered"}
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-[#A8A29E] leading-relaxed font-light max-w-md mb-6">
              {isId
                ? "Data sertifikasi, lisensi profesi, dan kredensial belum ditambahkan ke database. Anda dapat menambahkannya melalui modul Admin Sertifikasi."
                : "No certifications, professional licenses, or credentials have been registered in the database yet. You can manage and add them via the Admin Panel."}
            </p>
            <Link
              href="/admin/certifications"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#C29B72]/20"
            >
              <Plus className="w-4 h-4" />
              <span>{isId ? "Buka Modul Admin Sertifikasi" : "Open Admin Certifications"}</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* 2. FEATURED VERIFICATION SPOTLIGHT (Purely from DB) */}
          {spotlightCert && (
            <CertificatesSpotlight
              spotlightCert={spotlightCert}
              isId={isId}
              copiedId={copiedId}
              handleCopy={handleCopy}
              onPreview={setPreviewCert}
            />
          )}

          {/* 3. CURATED CERTIFICATE GALLERY SECTION */}
          <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-20 max-w-7xl 2xl:max-w-[1440px] mx-auto">
            <div className="flex flex-col gap-8 sm:gap-12">
              {/* Section Subheader */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 sm:pb-6 border-b border-stone-200/80 dark:border-[#2E2A27]">
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-[#8f663c] dark:text-[#e9bf93] font-semibold">
                    {isId ? "Arsip Dokumen Terdaftar" : "Registered Documents Archive"}
                  </span>
                  <h2 className="font-geist text-2xl sm:text-3xl font-bold text-[#1e1b19] dark:text-white mt-1">
                    {isId ? "Indeks Sertifikasi & Kredensial" : "Certification & Credentials Index"}
                  </h2>
                </div>
                <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-[#A8A29E] font-mono">
                  <span>
                    {filteredCerts.length} {isId ? "Catatan Terdaftar dalam Database" : "Records in Database"}
                  </span>
                  <FileCheck className="w-4 h-4 text-[#C29B72] dark:text-[#e9bf93]" />
                </div>
              </div>

              {/* 3-Column Certificate Grid */}
              {filteredCerts.length === 0 ? (
                <div className="py-16 text-center rounded-2xl bg-white/60 dark:bg-[#1C1917]/60 border border-stone-200 dark:border-[#2E2A27]">
                  <Award className="w-10 h-10 mx-auto text-stone-400 mb-3" />
                  <p className="text-sm text-stone-600 dark:text-stone-400">
                    {isId ? "Tidak ada sertifikat yang cocok dengan pencarian." : "No certificates match your query."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("ALL");
                      setSearchQuery("");
                    }}
                    className="mt-4 px-4 py-1.5 rounded-xl bg-[#C29B72]/20 text-[#8f663c] dark:text-[#e9bf93] text-xs font-medium cursor-pointer"
                  >
                    {isId ? "Reset Filter" : "Reset Filter"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {filteredCerts.map((cert, idx) => (
                    <CertificateCard
                      key={cert.id}
                      cert={cert}
                      idx={idx}
                      isId={isId}
                      onPreview={setPreviewCert}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 4. EDITORIAL VERIFICATION AUTHENTICITY NOTE & AUDIT LEDGER */}
          <CertificatesAuthenticityAudit isId={isId} />
        </>
      )}

      {/* 5. INTERACTIVE CERTIFICATE DETAIL MODAL */}
      <CertificateDetailModal
        previewCert={previewCert}
        onClose={() => setPreviewCert(null)}
        isId={isId}
      />
    </div>
  );
}

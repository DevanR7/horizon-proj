"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Award, Plus, RotateCcw, SearchX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type {
  PublicCertificationItem,
  CertificatesPublicClientProps,
  CertificateViewMode,
} from "../types";
import { isCertificationActive } from "../types";
import { CertificatesHeroHeader } from "./CertificatesHeroHeader";
import {
  CertificatesToolbar,
  type SortCriteria,
  type TypeTabItem,
  type CountOptionItem,
} from "./CertificatesToolbar";
import { FeaturedCertificateCard } from "./FeaturedCertificateCard";
import { CertificateCard } from "./CertificateCard";
import { CertificateListRow } from "./CertificateListRow";

const CertificateDetailModal = dynamic(
  () => import("./CertificateDetailModal").then((m) => m.CertificateDetailModal),
  { ssr: false }
);

export function CertificatesPublicClient({
  certifications,
  header,
}: CertificatesPublicClientProps) {
  const { language } = useLanguage();
  const isId = language === "id";
  const prefersReduced = useReducedMotion();

  const [currentType, setCurrentType] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>("recent");
  const [viewMode, setViewMode] = useState<CertificateViewMode>("grid");
  const [previewCert, setPreviewCert] = useState<PublicCertificationItem | null>(null);

  const hasHydratedUrlRef = useRef(false);

  // Read URL search params first before syncing writes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get("type");
    const filterParam = params.get("filter");
    const catParam = params.get("category");
    const skillParam = params.get("skill");
    const qParam = params.get("q");
    const sortParam = params.get("sort") as SortCriteria | null;
    const viewParam = params.get("view") as CertificateViewMode | null;
    const idParam = params.get("id");

    if (typeParam && ["all", "CERTIFICATION", "COURSE", "BOOTCAMP", "WORKSHOP"].includes(typeParam)) {
      setCurrentType(typeParam);
    } else if (filterParam) {
      if (filterParam.startsWith("type:")) {
        setCurrentType(filterParam.replace("type:", ""));
      } else if (filterParam.startsWith("cat:")) {
        setSelectedCategory(filterParam.replace("cat:", ""));
      }
    }

    if (catParam) setSelectedCategory(catParam);
    if (skillParam) setSelectedSkill(skillParam);
    if (qParam) setSearchQuery(qParam);
    if (sortParam && ["recent", "issuer", "title", "status"].includes(sortParam)) {
      setSortCriteria(sortParam);
    }
    if (viewParam && ["grid", "list"].includes(viewParam)) {
      setViewMode(viewParam);
    }
    if (idParam) {
      const targetCert = certifications.find((c) => String(c.id) === idParam);
      if (targetCert) setPreviewCert(targetCert);
    }

    hasHydratedUrlRef.current = true;
  }, [certifications]);

  // Write URL params after mount restore completes
  useEffect(() => {
    if (typeof window === "undefined" || !hasHydratedUrlRef.current) return;
    const params = new URLSearchParams();
    if (currentType !== "all") params.set("type", currentType);
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedSkill) params.set("skill", selectedSkill);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (sortCriteria !== "recent") params.set("sort", sortCriteria);
    if (viewMode !== "grid") params.set("view", viewMode);
    if (previewCert) params.set("id", String(previewCert.id));

    const queryString = params.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;

    window.history.replaceState(null, "", newUrl);
  }, [
    currentType,
    selectedCategory,
    selectedSkill,
    searchQuery,
    sortCriteria,
    viewMode,
    previewCert,
  ]);

  const pageTag = isId
    ? header?.tagId || header?.tag || "Sertifikasi, Kompetensi & HAKI"
    : header?.tag || "Verified Credentials & HAKI";

  const pageHeading = isId
    ? header?.headingId ||
      header?.heading ||
      "Sertifikasi kompetensi nasional, pelatihan teknis, HAKI Kemenkumham, dan kemahiran bahasa."
    : header?.heading ||
      "National vocational licenses, technical coursework, intellectual property, and language scores.";

  const pageSubheading = isId
    ? header?.subheadingId ||
      header?.subheading ||
      "Arsip kredensial resmi yang mencakup sertifikasi BNSP 3D Illustration, APTI Motion Graphic, kelas pemrograman & SQL Dicoding, HAKI buku Kemenkumham, prestasi robotika, serta TOEFL ITP dan IELC."
    : header?.subheading ||
      "Documented credentials spanning BNSP 3D Illustration, APTI Motion Graphic, Dicoding software and SQL tracks, HAKI book copyright, robotics awards, TOEFL ITP, and IELC English fluency.";

  // Real database summary counts
  const { activeCount, lifetimeCount, issuerCount } = useMemo(() => {
    const issuers = new Set<string>();
    let active = 0;
    let lifetime = 0;
    for (const c of certifications) {
      if (isCertificationActive(c.expiryDate, c.doesNotExpire)) active++;
      if (c.doesNotExpire) lifetime++;
      const cleanIssuer = c.issuer.trim().toLowerCase();
      if (cleanIssuer) issuers.add(cleanIssuer);
    }
    return { activeCount: active, lifetimeCount: lifetime, issuerCount: issuers.size };
  }, [certifications]);

  const typeTabs = useMemo<TypeTabItem[]>(() => {
    const tabs: TypeTabItem[] = [
      { id: "all", label: isId ? "Semua" : "All", count: certifications.length },
    ];
    const counts = new Map<string, number>();
    certifications.forEach((c) => {
      counts.set(c.type, (counts.get(c.type) || 0) + 1);
    });

    const ordered: Array<{ id: string; label: string }> = [
      { id: "CERTIFICATION", label: isId ? "Sertifikasi Profesi" : "Certifications" },
      { id: "COURSE", label: isId ? "Kursus & Spesialisasi" : "Courses" },
      { id: "BOOTCAMP", label: "Bootcamp" },
      { id: "WORKSHOP", label: "Workshop" },
    ];

    if (counts.size > 1) {
      for (const entry of ordered) {
        const count = counts.get(entry.id) || 0;
        if (count > 0) {
          tabs.push({ id: entry.id, label: entry.label, count });
        }
      }
    }

    return tabs;
  }, [certifications, isId]);

  const categories = useMemo<CountOptionItem[]>(() => {
    const map = new Map<string, { name: string; count: number }>();
    certifications.forEach((c) => {
      const cat = c.category?.trim();
      if (!cat) return;
      const lower = cat.toLowerCase();
      const existing = map.get(lower);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(lower, { name: cat, count: 1 });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [certifications]);

  const skills = useMemo<CountOptionItem[]>(() => {
    const map = new Map<string, { name: string; count: number }>();
    certifications.forEach((c) => {
      if (!c.skills) return;
      c.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((skill) => {
          const lower = skill.toLowerCase();
          const existing = map.get(lower);
          if (existing) {
            existing.count += 1;
          } else {
            map.set(lower, { name: skill, count: 1 });
          }
        });
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [certifications]);

  const filteredCerts = useMemo(() => {
    let result = certifications.filter((cert) => {
      if (currentType !== "all" && cert.type !== currentType) {
        return false;
      }
      if (selectedCategory) {
        if ((cert.category || "").trim().toLowerCase() !== selectedCategory.trim().toLowerCase()) {
          return false;
        }
      }
      if (selectedSkill) {
        const certSkills = (cert.skills || "")
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);
        if (!certSkills.includes(selectedSkill.trim().toLowerCase())) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const combined =
          `${cert.name} ${cert.issuer} ${cert.credentialId || ""} ${cert.skills || ""} ${cert.category || ""}`.toLowerCase();
        if (!combined.includes(query)) return false;
      }
      return true;
    });

    result = [...result].sort((a, b) => {
      if (sortCriteria === "issuer") return a.issuer.localeCompare(b.issuer);
      if (sortCriteria === "title") return a.name.localeCompare(b.name);
      if (sortCriteria === "status") {
        const aActive = isCertificationActive(a.expiryDate, a.doesNotExpire) ? 0 : 1;
        const bActive = isCertificationActive(b.expiryDate, b.doesNotExpire) ? 0 : 1;
        if (aActive !== bActive) return aActive - bActive;
      }
      return new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime();
    });

    return result;
  }, [certifications, currentType, selectedCategory, selectedSkill, searchQuery, sortCriteria]);

  const handleResetFilters = useCallback(() => {
    setCurrentType("all");
    setSelectedCategory(null);
    setSelectedSkill(null);
    setSearchQuery("");
    setSortCriteria("recent");
  }, []);

  const featuredCerts = useMemo(
    () => filteredCerts.filter((c) => c.isFeatured),
    [filteredCerts]
  );
  const archiveCerts = useMemo(
    () => (featuredCerts.length > 0 ? filteredCerts.filter((c) => !c.isFeatured) : filteredCerts),
    [filteredCerts, featuredCerts.length]
  );

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 flex flex-col gap-8 sm:gap-10 font-sans text-mono-text-primary">
      {/* 1. EDITORIAL HERO HEADER & REAL KPI STRIP */}
      <CertificatesHeroHeader
        pageTag={pageTag}
        pageHeading={pageHeading}
        pageSubheading={pageSubheading}
        totalCount={certifications.length}
        activeCount={activeCount}
        lifetimeCount={lifetimeCount}
        issuerCount={issuerCount}
        isId={isId}
      />

      {/* ZERO-DATA DB STATE */}
      {certifications.length === 0 ? (
        <section className="w-full max-w-2xl mx-auto py-12 sm:py-16 text-center">
          <div className="p-8 sm:p-10 rounded-2xl bg-mono-surface border border-mono-border-subtle flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-mono-surface-muted flex items-center justify-center text-slate-700 dark:text-slate-200 mb-4 border border-mono-border-subtle">
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-geist text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
              {isId ? "Belum Ada Data Sertifikasi" : "No Certifications Registered"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans max-w-md mb-6">
              {isId
                ? "Data sertifikasi belum ditambahkan ke database. Anda dapat menambahkannya melalui panel admin."
                : "No certification records have been added to the database yet. Add credentials from the admin dashboard."}
            </p>
            <Link
              href="/admin/certifications"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 font-geist text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{isId ? "Tambah di Admin Sertifikasi" : "Add in Admin Panel"}</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* 2. SINGLE-ROW EDITORIAL TOOLBAR */}
          <CertificatesToolbar
            typeTabs={typeTabs}
            currentType={currentType}
            setCurrentType={setCurrentType}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            categories={categories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            skills={skills}
            selectedSkill={selectedSkill}
            setSelectedSkill={setSelectedSkill}
            sortCriteria={sortCriteria}
            setSortCriteria={setSortCriteria}
            viewMode={viewMode}
            setViewMode={setViewMode}
            filteredCount={filteredCerts.length}
            totalCount={certifications.length}
            onResetFilters={handleResetFilters}
            isId={isId}
          />

          {/* 3. CREDENTIAL SHOWCASE + ARCHIVE LEDGER */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${viewMode}-${currentType}-${selectedCategory || "all"}-${selectedSkill || "all"}-${sortCriteria}-${searchQuery}`}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: prefersReduced ? 0 : 0.2, ease: "easeOut" }}
              className="flex flex-col gap-10 sm:gap-12"
            >
              {filteredCerts.length === 0 ? (
                /* Filtered-to-Zero Empty State */
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl bg-mono-surface border border-mono-border-subtle">
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-700 dark:text-sky-400 flex items-center justify-center mb-3">
                    <SearchX className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="font-geist text-base font-semibold text-slate-900 dark:text-white mb-1">
                    {isId ? "Tidak ditemukan kredensial yang cocok" : "No matching credentials found"}
                  </h2>
                  <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mb-5 leading-relaxed">
                    {isId
                      ? "Tidak ada sertifikat yang sesuai kriteria pencarian atau filter saat ini. Coba sesuaikan kata kunci atau reset filter."
                      : "No records matched current filter criteria. Try adjusting keywords or clearing filters."}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-5 py-2.5 rounded-full bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 text-xs font-geist font-semibold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isId ? "Reset Semua Filter" : "Reset All Filters"}</span>
                  </button>
                </div>
              ) : viewMode === "grid" ? (
                <>
                  {/* 3A. Featured Credential Specimen Showcase (RHYTHM 3 Asymmetric Focal Point) */}
                  {featuredCerts.length > 0 && (
                    <section aria-labelledby="featured-certs-heading" className="flex flex-col gap-5">
                      <div className="flex items-center justify-between border-b border-mono-border-subtle pb-3">
                        <h2
                          id="featured-certs-heading"
                          className="font-geist text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
                        >
                          {isId ? "Sertifikasi Utama" : "Featured Credentials"}
                        </h2>
                        <span className="font-geist tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                          {featuredCerts.length} {isId ? "Unggulan" : "Highlighted"}
                        </span>
                      </div>

                      <div className="flex flex-col gap-6">
                        <AnimatePresence mode="popLayout">
                          {featuredCerts.map((cert, idx) => (
                            <motion.div
                              key={cert.id}
                              layout="position"
                              initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.985 }}
                              whileInView={{ opacity: 1, y: 0, scale: 1 }}
                              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                              viewport={{ once: true, amount: 0.12 }}
                              transition={{
                                duration: prefersReduced ? 0 : 0.42,
                                delay: prefersReduced ? 0 : Math.min(idx * 0.08, 0.24),
                                ease: [0.22, 1, 0.36, 1],
                                layout: { duration: prefersReduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] },
                              }}
                            >
                              <FeaturedCertificateCard
                                cert={cert}
                                isId={isId}
                                onPreview={setPreviewCert}
                                selectedSkill={selectedSkill}
                                onSelectSkill={setSelectedSkill}
                              />
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </section>
                  )}

                  {/* 3B. Supporting Archive Grid */}
                  {archiveCerts.length > 0 && (
                    <section aria-labelledby="archive-certs-heading" className="flex flex-col gap-5">
                      {featuredCerts.length > 0 && (
                        <div className="flex items-center justify-between border-b border-mono-border-subtle pb-3">
                          <h2
                            id="archive-certs-heading"
                            className="font-geist text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
                          >
                            {isId ? "Direktori Lisensi & Pembelajaran" : "Credential Directory"}
                          </h2>
                          <span className="font-geist tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400">
                            {archiveCerts.length} {isId ? "Arsip" : "Records"}
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                        <AnimatePresence mode="popLayout">
                          {archiveCerts.map((cert, idx) => (
                            <motion.div
                              key={cert.id}
                              layout="position"
                              initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.985 }}
                              whileInView={{ opacity: 1, y: 0, scale: 1 }}
                              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                              viewport={{ once: true, amount: 0.12 }}
                              transition={{
                                duration: prefersReduced ? 0 : 0.4,
                                delay: prefersReduced ? 0 : (idx % 2) * 0.065,
                                ease: [0.22, 1, 0.36, 1],
                                layout: { duration: prefersReduced ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] },
                              }}
                              className="h-full"
                            >
                              <CertificateCard
                                cert={cert}
                                isId={isId}
                                onPreview={setPreviewCert}
                                selectedSkill={selectedSkill}
                                onSelectSkill={setSelectedSkill}
                              />
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </section>
                  )}
                </>
              ) : (
                /* Compact Archive Ledger View */
                <section aria-label={isId ? "Daftar Kredensial" : "Credential Ledger"} className="flex flex-col gap-3.5">
                  <AnimatePresence mode="popLayout">
                    {filteredCerts.map((cert, idx) => (
                      <motion.div
                        key={cert.id}
                        layout="position"
                        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: prefersReduced ? 0 : 0.34,
                          delay: prefersReduced ? 0 : Math.min(idx * 0.035, 0.16),
                          ease: [0.22, 1, 0.36, 1],
                          layout: { duration: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] },
                        }}
                      >
                        <CertificateListRow
                          cert={cert}
                          isId={isId}
                          onPreview={setPreviewCert}
                          selectedSkill={selectedSkill}
                          onSelectSkill={setSelectedSkill}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </section>
              )}
            </motion.div>
          </AnimatePresence>
        </>
      )}

      {/* 4. CERTIFICATE DETAIL & DOCUMENT VIEWER MODAL */}
      {previewCert && (
        <CertificateDetailModal
          previewCert={previewCert}
          onClose={() => setPreviewCert(null)}
          isId={isId}
        />
      )}
    </div>
  );
}

export default CertificatesPublicClient;

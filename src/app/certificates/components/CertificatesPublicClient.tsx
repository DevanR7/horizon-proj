"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import { Award, Plus, SearchX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type {
  PublicCertificationItem,
  ProfileDTO,
  CertificatesPublicClientProps,
  CertificateViewMode,
} from "../types";
import { isCertificationActive } from "../types";
import { CertificatesHeroHeader } from "./CertificatesHeroHeader";
import { CertificatesToolbar, type SortCriteria, type FilterPillItem } from "./CertificatesToolbar";
import { CertificateCard } from "./CertificateCard";
import { CertificateListRow } from "./CertificateListRow";
import dynamic from "next/dynamic";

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

  // States
  const [currentFilter, setCurrentFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>("recent");
  const [viewMode, setViewMode] = useState<CertificateViewMode>("grid");
  const [previewCert, setPreviewCert] = useState<PublicCertificationItem | null>(null);

  // Restore filters and deep-linked preview from URL search parameters on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const filterParam = params.get("filter");
    const qParam = params.get("q");
    const sortParam = params.get("sort") as SortCriteria | null;
    const viewParam = params.get("view") as CertificateViewMode | null;
    const idParam = params.get("id");

    if (filterParam) {
      setCurrentFilter(filterParam);
    }
    if (qParam) {
      setSearchQuery(qParam);
    }
    if (sortParam && ["recent", "issuer", "title", "status"].includes(sortParam)) {
      setSortCriteria(sortParam);
    }
    if (viewParam && ["grid", "list"].includes(viewParam)) {
      setViewMode(viewParam);
    }
    if (idParam) {
      const targetCert = certifications.find((c) => String(c.id) === idParam);
      if (targetCert) {
        setPreviewCert(targetCert);
      }
    }
  }, [certifications]);

  // Synchronize active filters with URL search parameters (non-reloading)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (currentFilter !== "all") params.set("filter", currentFilter);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (sortCriteria !== "recent") params.set("sort", sortCriteria);
    if (viewMode !== "grid") params.set("view", viewMode);
    if (previewCert) params.set("id", String(previewCert.id));

    const queryString = params.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;

    window.history.replaceState(null, "", newUrl);
  }, [currentFilter, searchQuery, sortCriteria, viewMode, previewCert]);

  // Dynamic Page Heading & Subheading from DB / PageHeader with fallback
  const pageHeading = isId
    ? header?.headingId || header?.heading || "Sertifikasi & Kredensial"
    : header?.heading || "Certificates & Credentials";

  const pageSubheading = isId
    ? header?.subheadingId ||
      header?.subheading ||
      "Dokumentasi resmi sertifikasi profesi, lisensi kompetensi teknik, spesialisasi arsitektur cloud, serta sertifikat pembelajaran berkelanjutan yang telah terverifikasi keabsahannya."
    : header?.subheading ||
      "Official documentation of professional certifications, engineering competencies, cloud architecture credentials, and verified continuous learning achievements.";

  // Active Count based on real database records
  const activeCount = useMemo(() => {
    return certifications.filter((c) =>
      isCertificationActive(c.expiryDate, c.doesNotExpire)
    ).length;
  }, [certifications]);

  // Generate Filter Pills dynamically from REAL database certifications
  const filterPills = useMemo<FilterPillItem[]>(() => {
    const pills: FilterPillItem[] = [
      {
        id: "all",
        label: isId ? "Semua" : "All",
        count: certifications.length,
      },
    ];

    // 1. Group by Types if multiple types exist
    const typeMap = new Map<string, number>();
    certifications.forEach((c) => {
      typeMap.set(c.type, (typeMap.get(c.type) || 0) + 1);
    });

    if (typeMap.size > 1) {
      if (typeMap.has("CERTIFICATION")) {
        pills.push({
          id: "type:CERTIFICATION",
          label: isId ? "Sertifikasi Profesi" : "Certifications",
          count: typeMap.get("CERTIFICATION") || 0,
        });
      }
      if (typeMap.has("COURSE")) {
        pills.push({
          id: "type:COURSE",
          label: isId ? "Kursus & Spesialisasi" : "Courses",
          count: typeMap.get("COURSE") || 0,
        });
      }
      if (typeMap.has("BOOTCAMP")) {
        pills.push({
          id: "type:BOOTCAMP",
          label: "Bootcamp",
          count: typeMap.get("BOOTCAMP") || 0,
        });
      }
      if (typeMap.has("WORKSHOP")) {
        pills.push({
          id: "type:WORKSHOP",
          label: "Workshop",
          count: typeMap.get("WORKSHOP") || 0,
        });
      }
    }

    // 2. Add Distinct Categories from real database items
    const catMap = new Map<string, number>();
    certifications.forEach((c) => {
      const cat = c.category?.trim();
      if (cat) {
        catMap.set(cat, (catMap.get(cat) || 0) + 1);
      }
    });

    catMap.forEach((count, cat) => {
      pills.push({
        id: `cat:${cat.toLowerCase()}`,
        label: cat,
        count,
      });
    });

    return pills;
  }, [certifications, isId]);

  // Filter & Sort Logic
  const filteredCerts = useMemo(() => {
    let result = certifications.filter((cert) => {
      // 1. Match Filter Pill
      let matchesFilter = true;
      if (currentFilter !== "all") {
        if (currentFilter.startsWith("type:")) {
          const targetType = currentFilter.replace("type:", "");
          matchesFilter = cert.type === targetType;
        } else if (currentFilter.startsWith("cat:")) {
          const targetCat = currentFilter.replace("cat:", "").toLowerCase();
          matchesFilter = (cert.category || "").trim().toLowerCase() === targetCat;
        }
      }

      // 2. Match Search Query
      let matchesSearch = true;
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const combined = `${cert.name} ${cert.issuer} ${cert.credentialId || ""} ${cert.skills || ""} ${cert.category || ""}`.toLowerCase();
        matchesSearch = combined.includes(query);
      }

      return matchesFilter && matchesSearch;
    });

    // 3. Sort
    result = [...result].sort((a, b) => {
      if (sortCriteria === "issuer") {
        return a.issuer.localeCompare(b.issuer);
      }
      if (sortCriteria === "title") {
        return a.name.localeCompare(b.name);
      }
      if (sortCriteria === "status") {
        const aActive = isCertificationActive(a.expiryDate, a.doesNotExpire) ? 0 : 1;
        const bActive = isCertificationActive(b.expiryDate, b.doesNotExpire) ? 0 : 1;
        if (aActive !== bActive) return aActive - bActive;
      }
      // default: recent (issueDate desc)
      const aDate = new Date(a.issueDate).getTime();
      const bDate = new Date(b.issueDate).getTime();
      return bDate - aDate;
    });

    return result;
  }, [certifications, currentFilter, searchQuery, sortCriteria]);

  const handleResetFilters = useCallback(() => {
    setCurrentFilter("all");
    setSearchQuery("");
    setSortCriteria("recent");
  }, []);

  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 flex flex-col gap-8 sm:gap-10 font-sans text-mono-text-primary">
      {/* 1. EDITORIAL HEADER SECTION */}
      <CertificatesHeroHeader
        pageHeading={pageHeading}
        pageSubheading={pageSubheading}
        activeCount={activeCount}
        totalCount={certifications.length}
        isId={isId}
      />

      {/* ZERO-DATA STATE (If database has 0 certifications) */}
      {certifications.length === 0 ? (
        <section className="w-full max-w-2xl mx-auto py-12 sm:py-16 text-center">
          <div className="p-8 sm:p-10 rounded-2xl bg-mono-surface border border-mono-border-subtle shadow-xs flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-mono-surface-muted flex items-center justify-center text-mono-text-primary mb-4 border border-mono-border-subtle">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-geist text-lg sm:text-xl font-bold tracking-tight text-mono-text-primary mb-2">
              {isId ? "Belum Ada Data Sertifikasi" : "No Certifications Registered"}
            </h3>
            <p className="text-xs sm:text-sm text-mono-text-secondary leading-relaxed font-sans max-w-md mb-6">
              {isId
                ? "Data sertifikasi belum ditambahkan ke database. Anda dapat mengelola dan menambahkannya secara langsung melalui panel admin."
                : "No certification records have been registered in the database yet. You can manage and add them directly via the Admin Panel."}
            </p>
            <Link
              href="/admin/certifications"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-mono-border-strong text-white dark:text-mono-canvas font-sans text-xs font-semibold hover:opacity-90 transition-opacity shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{isId ? "Buka Admin Sertifikasi" : "Open Admin Certifications"}</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* 2. TOOLBAR: SEARCH, SORTS, VIEW SWITCHERS, AND FILTER PILLS */}
          <CertificatesToolbar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            sortCriteria={sortCriteria}
            setSortCriteria={setSortCriteria}
            viewMode={viewMode}
            setViewMode={setViewMode}
            currentFilter={currentFilter}
            setCurrentFilter={setCurrentFilter}
            filterPills={filterPills}
            isId={isId}
          />

          {/* 3. CERTIFICATE LISTING CONTAINER (GRID / LIST VIEW) */}
          <section aria-label="Daftar Sertifikasi" className="w-full">
            {filteredCerts.length === 0 ? (
              /* Empty Search State */
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center border border-dashed border-mono-border-subtle rounded-xl bg-mono-surface-muted/30">
                <SearchX className="w-9 h-9 text-mono-text-muted mb-3" />
                <h3 className="font-geist text-base sm:text-lg font-semibold tracking-tight text-mono-text-primary mb-1">
                  {isId ? "Tidak ada kredensial yang cocok" : "No matching credentials found"}
                </h3>
                <p className="font-sans text-xs sm:text-sm text-mono-text-secondary max-w-sm mb-4">
                  {isId
                    ? "Periksa kembali kata kunci pencarian Anda atau ubah filter kategori yang dipilih."
                    : "Please adjust your search terms or select a different category filter."}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-lg bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover text-mono-text-primary font-sans text-xs font-medium transition-colors cursor-pointer"
                >
                  {isId ? "Reset Filter" : "Reset Filters"}
                </button>
              </div>
            ) : viewMode === "grid" ? (
              /* Grid View (2 cols on md+) */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {filteredCerts.map((cert) => (
                  <CertificateCard
                    key={cert.id}
                    cert={cert}
                    isId={isId}
                    onPreview={setPreviewCert}
                  />
                ))}
              </div>
            ) : (
              /* List / Agenda View */
              <div className="flex flex-col gap-3 sm:gap-4">
                {filteredCerts.map((cert) => (
                  <CertificateListRow
                    key={cert.id}
                    cert={cert}
                    isId={isId}
                    onPreview={setPreviewCert}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* 4. CERTIFICATE DETAIL MODAL */}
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

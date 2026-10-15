import prisma from "@/lib/prisma";

export interface PageHeaderItem {
  pageKey: string;
  tag?: string | null;
  tagId?: string | null;
  heading?: string | null;
  headingId?: string | null;
  subheading?: string | null;
  subheadingId?: string | null;
  badge?: string | null;
  badgeId?: string | null;
}

export const DEFAULT_PAGE_HEADERS: Record<string, PageHeaderItem> = {
  about: {
    pageKey: "about",
    tag: "Ethos & Capabilities",
    tagId: "Pilar & Kapabilitas",
    heading: "Bridging systems analysis, modern technology, and business growth strategy.",
    headingId: "Menjembatani analisis sistem, teknologi modern, dan strategi pertumbuhan bisnis.",
    subheading:
      "Multidisciplinary professional specializing in systems analysis, modern web engineering, and digital growth strategy. Experienced in transforming operational complexity into streamlined workflows while designing creative campaigns that drive measurable impact.",
    subheadingId:
      "Profesional multidisiplin yang berspesialisasi dalam analisis sistem, rekayasa web modern, dan strategi pertumbuhan digital. Berpengalaman mengubah kompleksitas operasional menjadi alur kerja yang terstruktur dan berdampak nyata.",
    badge: "Architectural Ethos",
    badgeId: "Etos Arsitektur",
  },
  process: {
    pageKey: "process",
    tag: "Engineering Lifecycle & Execution Methodology",
    tagId: "Metodologi & Alur Eksekusi Rekayasa Sistem",
    heading: "Architectural discipline from systems scoping to production handover.",
    headingId: "Disiplin arsitektural dari tahap riset kebutuhan hingga serah terima produksi.",
    subheading:
      "A structured, milestone-driven framework bridging systems analysis, creative media production, and data-backed growth marketing.",
    subheadingId:
      "Kerangka kerja terstruktur berbasis pencapaian terukur yang menghubungkan analisis sistem, produksi materi kreatif, dan pemasaran berbasis data.",
    badge: "4-Stage Iterative Framework",
    badgeId: "Alur Kerja 4 Tahap",
  },
  projects: {
    pageKey: "projects",
    tag: "Selected Works & Showcase",
    tagId: "Koleksi Karya & Portofolio",
    heading: "Crafted for real-world impact. Engineered with precision.",
    headingId: "Dirancang untuk dampak nyata. Direkayasa dengan presisi tinggi.",
    subheading:
      "A curated exhibition of web systems, digital marketing campaigns, and creative prototypes engineered for measurable impact.",
    subheadingId:
      "Eksibisi terkurasi dari sistem aplikasi web, kampanye pemasaran digital, dan prototipe antarmuka interaktif teruji.",
    badge: "Verified Production",
    badgeId: "Produksi Terverifikasi",
  },
  "case-studies": {
    pageKey: "case-studies",
    tag: "Selected Works & Showcase",
    tagId: "Koleksi Karya & Portofolio",
    heading: "Crafted for real-world impact. Engineered with precision.",
    headingId: "Dirancang untuk dampak nyata. Direkayasa dengan presisi tinggi.",
    subheading:
      "A curated exhibition of web systems, digital marketing campaigns, and creative prototypes engineered for measurable impact.",
    subheadingId:
      "Eksibisi terkurasi dari sistem aplikasi web, kampanye pemasaran digital, dan prototipe antarmuka interaktif teruji.",
    badge: "Verified Production",
    badgeId: "Produksi Terverifikasi",
  },
  experience: {
    pageKey: "experience",
    tag: "Track Record & Pathway",
    tagId: "Linimasa & Jejak Karir",
    heading: "Production engineering & academic foundations built with discipline.",
    headingId: "Pengalaman rekayasa sistem produksi & pondasi akademik yang teruji.",
    subheading:
      "A chronological timeline of hands-on software development, systems architecture, and academic milestones.",
    subheadingId:
      "Linimasa kronologis perjalanan pengembangan perangkat lunak, arsitektur sistem, dan capaian akademik.",
    badge: "Career Pathway",
    badgeId: "Jalur Karir",
  },
  contact: {
    pageKey: "contact",
    tag: "Direct Channels & Collaboration",
    tagId: "Saluran Komunikasi & Kolaborasi",
    heading: "Let's build scalable systems that drive real growth.",
    headingId: "Mari bangun sistem andal yang mendorong pertumbuhan nyata.",
    subheading:
      "Get in touch for systems architecture consulting, technical advisory, full-stack web engineering, or direct project collaboration.",
    subheadingId:
      "Hubungi untuk konsultasi arsitektur sistem, saran teknis, pengembangan web full-stack, atau kolaborasi proyek langsung.",
    badge: "Active Inquiries",
    badgeId: "Inquiry Terbuka",
  },
  certificates: {
    pageKey: "certificates",
    tag: "Curated Registry // Folio 03",
    tagId: "Registri Terkurasi // Folio 03",
    heading: "Certifications & Professional Honors",
    headingId: "Sertifikasi & Lisensi Profesional",
    subheading:
      "A rigorous manifest of lifelong learning, architectural standards, and verified domain mastery audited by global and national institutions.",
    subheadingId:
      "Manifestasi pembelajaran seumur hidup, rigor intelektual, dan penguasaan keahlian yang diaudit oleh institusi kredibel global dan nasional.",
    badge: "Verified Registry",
    badgeId: "Registri Terverifikasi",
  },
  activities: {
    pageKey: "activities",
    tag: "Leadership & Initiatives // 04",
    tagId: "Kepemimpinan & Inisiatif // 04",
    heading: "Activities, Community & Leadership Footprints",
    headingId: "Kegiatan, Komunitas & Jejak Kepemimpinan",
    subheading:
      "A continuum of student governance, technical mentorship, community organizing, and academic symposium contributions.",
    subheadingId:
      "Meniti jejak kepemimpinan, kontribusi tata kelola organisasi, kepanitiaan strategis, dan pengabdian masyarakat.",
    badge: "Active Initiatives",
    badgeId: "Inisiatif Aktif",
  },
};

/**
 * Retrieve page header data with fallback to defaults
 */
export async function getPageHeader(pageKey: string): Promise<PageHeaderItem> {
  const fallback = DEFAULT_PAGE_HEADERS[pageKey] || { pageKey };

  try {
    const pageHeaderDelegate = (prisma as any)?.pageHeader;
    if (!pageHeaderDelegate || typeof pageHeaderDelegate.findUnique !== "function") {
      return fallback;
    }

    let record = await pageHeaderDelegate.findUnique({
      where: { pageKey },
    });

    if (!record && pageKey === "projects") {
      record = await pageHeaderDelegate.findUnique({
        where: { pageKey: "case-studies" },
      });
    }

    if (!record) return fallback;

    return {
      pageKey: record.pageKey,
      tag: record.tag || fallback.tag,
      tagId: record.tagId || fallback.tagId,
      heading: record.heading || fallback.heading,
      headingId: record.headingId || fallback.headingId,
      subheading: record.subheading || fallback.subheading,
      subheadingId: record.subheadingId || fallback.subheadingId,
      badge: record.badge || fallback.badge,
      badgeId: record.badgeId || fallback.badgeId,
    };
  } catch (err) {
    console.error(`Failed to load page header for ${pageKey}:`, err);
    return fallback;
  }
}

/**
 * Retrieve all page headers for the CMS admin panel
 */
export async function getAllPageHeaders(): Promise<Record<string, PageHeaderItem>> {
  const result: Record<string, PageHeaderItem> = { ...DEFAULT_PAGE_HEADERS };

  try {
    const pageHeaderDelegate = (prisma as any)?.pageHeader;
    if (!pageHeaderDelegate || typeof pageHeaderDelegate.findMany !== "function") {
      return result;
    }

    const records = await pageHeaderDelegate.findMany();
    for (const r of records) {
      const fallback = DEFAULT_PAGE_HEADERS[r.pageKey];
      result[r.pageKey] = {
        pageKey: r.pageKey,
        tag: r.tag ?? fallback?.tag ?? null,
        tagId: r.tagId ?? fallback?.tagId ?? null,
        heading: r.heading ?? fallback?.heading ?? null,
        headingId: r.headingId ?? fallback?.headingId ?? null,
        subheading: r.subheading ?? fallback?.subheading ?? null,
        subheadingId: r.subheadingId ?? fallback?.subheadingId ?? null,
        badge: r.badge ?? fallback?.badge ?? null,
        badgeId: r.badgeId ?? fallback?.badgeId ?? null,
      };
    }
    // If "projects" header is not customized in DB but "case-studies" is, mirror it for "projects"
    if (result["case-studies"] && (!records.some((r: any) => r.pageKey === "projects"))) {
      result.projects = {
        ...result["case-studies"],
        pageKey: "projects",
      };
    }
  } catch (err) {
    console.error("Failed to load all page headers:", err);
  }

  return result;
}

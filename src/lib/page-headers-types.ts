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
    tag: "Personal Profile",
    tagId: "Profil Pribadi",
    heading: "Bridging systems analysis, modern technology, and business growth strategy.",
    headingId: "Menjembatani analisis sistem, teknologi modern, dan strategi pertumbuhan bisnis.",
    subheading:
      "Multidisciplinary professional specializing in systems analysis, modern web engineering, and digital growth strategy. Experienced in transforming operational complexity into streamlined workflows while designing creative campaigns that drive measurable impact.",
    subheadingId:
      "Profesional multidisiplin yang berspesialisasi dalam analisis sistem, rekayasa web modern, dan strategi pertumbuhan digital. Berpengalaman mengubah kompleksitas operasional menjadi alur kerja yang terstruktur dan berdampak nyata.",
    badge: null,
    badgeId: null,
  },
  process: {
    pageKey: "process",
    tag: "Process & Methodology",
    tagId: "Alur Kerja & Metodologi",
    heading: "How I think, architect, and deliver digital systems.",
    headingId: "Bagaimana saya merancang, membangun, dan merilis sistem.",
    subheading:
      "A disciplined, transparent approach to turning complex requirements into clean, performant, and maintainable software.",
    subheadingId:
      "Pendekatan terstruktur dan transparan untuk mengubah kebutuhan kompleks menjadi sistem yang bersih, andal, dan mudah dikelola.",
    badge: null,
    badgeId: null,
  },
  projects: {
    pageKey: "projects",
    tag: null,
    tagId: null,
    heading: "Selected Works & Systems Archive",
    headingId: "Arsip Sistem & Karya Terpilih",
    subheading:
      "Systematic documentation of digital products, enterprise software architectures, and resilient high-throughput interfaces engineered with methodological precision.",
    subheadingId:
      "Dokumentasi sistematis perancangan produk digital, arsitektur sistem skala enterprise, dan eksplorasi antarmuka berdaya tahan tinggi. Setiap proyek dirancang dengan ketelitian metodologis dan integritas teknik.",
    badge: null,
    badgeId: null,
  },
  "case-studies": {
    pageKey: "case-studies",
    tag: null,
    tagId: null,
    heading: "Selected Works & Systems Archive",
    headingId: "Arsip Sistem & Karya Terpilih",
    subheading:
      "Systematic documentation of digital products, enterprise software architectures, and resilient high-throughput interfaces engineered with methodological precision.",
    subheadingId:
      "Dokumentasi sistematis perancangan produk digital, arsitektur sistem skala enterprise, dan eksplorasi antarmuka berdaya tahan tinggi. Setiap proyek dirancang dengan ketelitian metodologis dan integritas teknik.",
    badge: null,
    badgeId: null,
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
    badge: null,
    badgeId: null,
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
    badge: null,
    badgeId: null,
  },
  certificates: {
    pageKey: "certificates",
    tag: null,
    tagId: null,
    heading: "Certifications & Professional Honors",
    headingId: "Sertifikasi & Lisensi Profesional",
    subheading:
      "A rigorous manifest of lifelong learning, architectural standards, and verified domain mastery audited by global and national institutions.",
    subheadingId:
      "Manifestasi pembelajaran seumur hidup, rigor intelektual, dan penguasaan keahlian yang diaudit oleh institusi kredibel global dan nasional.",
    badge: null,
    badgeId: null,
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
    badge: null,
    badgeId: null,
  },
};

export interface ParsedPractices {
  category: string;
  categoryId: string;
  practices: string[];
  practicesId: string[];
  milestone: string;
  milestoneId: string;
}

export function parsePracticesData(raw?: string | null): ParsedPractices {
  if (!raw) {
    return {
      category: "",
      categoryId: "",
      practices: [],
      practicesId: [],
      milestone: "",
      milestoneId: "",
    };
  }
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null) {
      return {
        category: parsed.category || "",
        categoryId: parsed.categoryId || "",
        practices: Array.isArray(parsed.practices) ? parsed.practices : [],
        practicesId: Array.isArray(parsed.practicesId) ? parsed.practicesId : [],
        milestone: parsed.milestone || "",
        milestoneId: parsed.milestoneId || "",
      };
    }
  } catch {
    const lines = raw
      .split("\n")
      .map((l) => l.trim().replace(/^[-*•\d+.]\s*/, ""))
      .filter(Boolean);
    return {
      category: "",
      categoryId: "",
      practices: lines,
      practicesId: [],
      milestone: "",
      milestoneId: "",
    };
  }
  return {
    category: "",
    categoryId: "",
    practices: [],
    practicesId: [],
    milestone: "",
    milestoneId: "",
  };
}

export const STEP_PRESETS = [
  {
    stepNumber: "01",
    phase: "PHASE I: DISCOVERY & ANALYSIS",
    phaseId: "FASE I: RISET & ANALISIS",
    title: "Discovery & Systems Scoping",
    titleId: "Riset Kebutuhan & Analisis Sistem",
    description:
      "Deconstructing business goals, user behavioral patterns, operational workflows, and data requirements before execution.",
    descriptionId:
      "Menganalisis tujuan bisnis, pola perilaku pengguna, alur kerja operasional, dan struktur data sebelum tahap eksekusi.",
    deliverable: "Strategic Blueprint & Requirements Spec",
    deliverableId: "Cetak Biru Strategis & Spesifikasi Kebutuhan",
    tags: "Workflow Analysis, Audience Insights, Domain Modeling",
    tagsId: "Analisis Alur Kerja, Wawasan Audien, Pemodelan Domain",
    iconName: "Search",
    previewType: "practices",
    previewData: JSON.stringify(
      {
        category: "Discovery & Scoping",
        categoryId: "Riset Kebutuhan & Analisis",
        practices: [
          "Business problem deconstruction & measurable KPI definition",
          "Market research, user behavior profiling & audience targeting",
          "Operational workflow mapping (BPMN) & data entity modeling",
          "Feasibility audit, competitive benchmarking & risk assessment",
        ],
        practicesId: [
          "Dekomposisi masalah bisnis & penentuan KPI hasil terukur",
          "Riset pasar, pemetaan perilaku pengguna & segmentasi audiens",
          "Pemetaan alur operasional (BPMN) & pemodelan entitas data",
          "Audit kelayakan, tolok ukur kompetitor & mitigasi risiko",
        ],
        milestone: "Verified Requirements & Strategic Scope",
        milestoneId: "Spesifikasi Kebutuhan Terverifikasi & Lingkup Strategis",
      },
      null,
      2
    ),
  },
  {
    stepNumber: "02",
    phase: "PHASE II: STRATEGY & ARCHITECTURE",
    phaseId: "FASE II: STRATEGI & ARSITEKTUR",
    title: "Strategic Planning & Architecture",
    titleId: "Perancangan Strategi & Arsitektur",
    description:
      "Designing conversion funnels, brand creative direction, interactive UI/UX prototypes, and resilient system architectures.",
    descriptionId:
      "Merancang funnel konversi, arahan kreatif merek, prototipe antarmuka interaktif, dan arsitektur sistem yang andal.",
    deliverable: "Campaign Plan, UI Prototype & Tech Blueprint",
    deliverableId: "Rencana Kampanye, Prototipe UI & Arsitektur Sistem",
    tags: "Funnel Architecture, UI/UX Prototypes, System Design",
    tagsId: "Arsitektur Funnel, Prototipe UI/UX, Desain Sistem",
    iconName: "Layers",
    previewType: "practices",
    previewData: JSON.stringify(
      {
        category: "Strategy & System Design",
        categoryId: "Strategi & Desain Sistem",
        practices: [
          "Multi-touch conversion funnel design & messaging hierarchy",
          "High-fidelity UI/UX component systems & responsive wireframing",
          "Database schema normalization & type-safe API contract mapping",
          "Creative asset storyboard, content schedule & ad campaign briefs",
        ],
        practicesId: [
          "Perancangan funnel konversi & hierarki pesan kampanye",
          "Penyusunan sistem komponen antarmuka (UI/UX) & wireframe responsif",
          "Normalisasi skema basis data & pemetaan kontrak API",
          "Penyusunan storyboard konten kreatif, jadwal rilis & brief kampanye",
        ],
        milestone: "Validated Blueprints & Interactive Prototypes",
        milestoneId: "Cetak Biru Tervalidasi & Prototipe Interaktif",
      },
      null,
      2
    ),
  },
  {
    stepNumber: "03",
    phase: "PHASE III: PRODUCTION & DELIVERY",
    phaseId: "FASE III: PRODUKSI & EKSEKUSI",
    title: "Execution, Production & Implementation",
    titleId: "Produksi Kreatif & Implementasi Solusi",
    description:
      "Building clean-coded web applications, producing high-impact creative media assets, and launching integrated marketing campaigns.",
    descriptionId:
      "Membangun aplikasi web dengan kode bersih, memproduksi materi kreatif berdaya pikat tinggi, dan mengeksekusi kampanye terintegrasi.",
    deliverable: "Functional Web Platform & Published Assets",
    deliverableId: "Platform Web Fungsional & Materi Kampanye Rilis",
    tags: "Full-Stack Dev, Content Production, Ad Campaign Setup",
    tagsId: "Pengembangan Web, Produksi Konten, Setup Kampanye Iklan",
    iconName: "Code",
    previewType: "practices",
    previewData: JSON.stringify(
      {
        category: "Production & Implementation",
        categoryId: "Produksi & Implementasi",
        practices: [
          "Modular, accessible frontend engineering & reliable backend integration",
          "Multimedia creative asset generation (graphics, video edits, copy)",
          "Paid advertising campaign setup, tracking pixel & conversion event wiring",
          "Quality assurance cross-device audit, functional tests & copy review",
        ],
        practicesId: [
          "Implementasi frontend responsif & integrasi backend yang tangguh",
          "Produksi aset multimedia (desain visual, editing video & copywriting)",
          "Penyiapan kampanye iklan berbayar, integrasi tracking pixel & analitik",
          "Uji kualitas lintas perangkat, review fungsional & verifikasi narasi",
        ],
        milestone: "Production-Ready Solution & Live Rollout",
        milestoneId: "Solusi Siap Produksi & Peluncuran Resmi",
      },
      null,
      2
    ),
  },
  {
    stepNumber: "04",
    phase: "PHASE IV: OPTIMIZATION & GROWTH",
    phaseId: "FASE IV: OPTIMASI & PERTUMBUHAN",
    title: "Analytics, Testing & Growth Tuning",
    titleId: "Analisis Data, Pengujian & Skalabilitas",
    description:
      "Analyzing operational telemetry and campaign performance data to run A/B testing, optimize conversion rates, and ensure scalability.",
    descriptionId:
      "Menganalisis performa sistem dan data kampanye untuk A/B testing, meningkatkan konversi, dan menjamin skalabilitas berkelanjutan.",
    deliverable: "Performance Audit, ROAS Report & Scaled Operations",
    deliverableId: "Audit Performa, Laporan Konversi & Operasional Skalabel",
    tags: "Data Analytics, A/B Testing, Continuous Optimization",
    tagsId: "Analitik Data, A/B Testing, Optimasi Berkelanjutan",
    iconName: "Rocket",
    previewType: "practices",
    previewData: JSON.stringify(
      {
        category: "Measurement & Scaling",
        categoryId: "Pengukuran & Skalabilitas",
        practices: [
          "Real-time data telemetry tracking (traffic, conversion funnels, ROAS)",
          "Core Web Vitals profiling, query tuning & latency reduction",
          "Iterative A/B testing of ad creatives, landing page copy & CTA hooks",
          "Automated uptime monitoring, routine maintenance & scaling roadmap",
        ],
        practicesId: [
          "Pelacakan data real-time (alur konversi, interaksi audiens, ROAS)",
          "Optimasi Core Web Vitals, efisiensi query & kecepatan muat halaman",
          "Pengujian A/B iteratif pada materi iklan, teks penawaran & tombol CTA",
          "Pemantauan otomatis stabilitas sistem & rekomendasi ekspansi berkala",
        ],
        milestone: "Optimized Metrics & Sustainable Growth",
        milestoneId: "Metrik Optimal & Pertumbuhan Berkelanjutan",
      },
      null,
      2
    ),
  },
];

import {
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Database,
  Server,
  Activity,
  Code,
  Sparkles,
  Lock,
  Globe,
  Terminal,
  Search,
  Rocket,
  CheckCircle2,
  Workflow,
  BarChart3,
  Palette,
  Compass,
} from "lucide-react";

export const PILLAR_ICONS: Record<string, any> = {
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Database,
  Server,
  Activity,
  Code,
  Sparkles,
  Lock,
  Globe,
  Terminal,
  Search,
  Rocket,
  CheckCircle2,
  Workflow,
  BarChart3,
  Palette,
  Compass,
};

export const PILLAR_COLORS = [
  "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/25",
  "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
  "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
  "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
];

export const DEFAULT_PILLARS = [
  {
    icon: Cpu,
    title: "Systems Analysis & ERP Architecture",
    titleId: "Analisis Sistem & Arsitektur ERP",
    color: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/25",
    description:
      "Analisis proses bisnis secara mendalam, normalisasi basis data relasional berskala besar (>100 tabel), serta perancangan modul ERP terpusat dengan verifikasi akurasi data.",
    descriptionEn:
      "In-depth business workflow decomposition, relational database normalization (>100 tables), and centralized ERP module design backed by verified data accuracy.",
    specs: ["40-Module ERP Design", ">100 Relational Tables", "Data Integrity"],
  },
  {
    icon: Code,
    title: "Full-Stack Web Engineering",
    titleId: "Rekayasa Web Full-Stack",
    color: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
    description:
      "Pembangunan aplikasi web end-to-end menggunakan Laravel, Vue.js, Inertia.js, Next.js, dan TypeScript, lengkap dengan integrasi payment gateway, logistik, dan kontrol akses berbasis peran.",
    descriptionEn:
      "End-to-end web engineering with Laravel, Vue.js, Inertia.js, Next.js, and TypeScript, complete with payment and shipping integrations and role-based access control.",
    specs: ["Laravel & Vue.js", "Next.js & TypeScript", "Payment & API Integration"],
  },
  {
    icon: Palette,
    title: "UI Engineering & 3D Multimedia Craft",
    titleId: "Rekayasa Antarmuka & Visual Multimedia",
    color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    description:
      "Memadukan ketelitian logika sistem dengan kepekaan visual dari latar belakang Multimedia SMK, sertifikasi BNSP 3D Illustration Artist, serta APTI Motion Graphic.",
    descriptionEn:
      "Combining structured systems logic with visual sensitivity rooted in vocational Multimedia, BNSP 3D Illustration certification, and APTI Motion Graphic mastery.",
    specs: ["UI/UX Design Systems", "BNSP 3D Illustration", "Motion & Visual Clarity"],
  },
  {
    icon: ShieldCheck,
    title: "Execution Discipline & Technical Leadership",
    titleId: "Disiplin Eksekusi & Kepemimpinan Teknis",
    color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    description:
      "Komitmen kerja tuntas dari perencanaan hingga pengujian otomatis (PHPUnit & Pest), penyusunan dokumentasi teknis ber-HAKI, serta kepemimpinan tim lintas divisi.",
    descriptionEn:
      "Start-to-finish delivery discipline backed by automated testing (PHPUnit & Pest), HAKI-registered technical authorship, and cross-functional team coordination.",
    specs: ["Start-to-Finish Delivery", "Automated QA (Pest/PHPUnit)", "HAKI & Team Leadership"],
  },
];

export const DEFAULT_ETHOS = {
  quoteEn:
    "Every system should stand on *verified data accuracy*, take shape through *clear and intuitive interfaces*, and be delivered with _start-to-finish execution discipline_.",
  quoteId:
    "Setiap sistem harus dibangun di atas *akurasi data yang terverifikasi*, dirancang dengan *antarmuka yang jernih dan manusiawi*, serta diselesaikan dengan _disiplin kerja hingga tuntas_.",
  author: "Devan Ramiro Putra, Tjen, S.Kom.",
  tagEn: "Work Ethos & Commitments",
  tagId: "Etos & Prinsip Kerja",
};

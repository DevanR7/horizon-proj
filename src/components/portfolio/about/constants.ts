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
  "text-[#8f663c] dark:text-[#e9bf93] bg-[#C29B72]/10 border-[#C29B72]/25",
  "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
  "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
  "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
];

export const DEFAULT_PILLARS = [
  {
    icon: Cpu,
    title: "Systems & Business Workflow Analysis",
    titleId: "Analisis Alur Kerja Bisnis & Sistem",
    color: "text-[#8f663c] dark:text-[#e9bf93] bg-[#C29B72]/10 border-[#C29B72]/25",
    description:
      "Dekomposisi proses bisnis kompleks menjadi alur kerja terstruktur (BPMN), perancangan relasi data efisien, dan eliminasi bottleneck operasional.",
    descriptionEn:
      "Deconstructing complex business operations into structured BPMN workflows, architecting efficient data models, and eliminating bottlenecks.",
    specs: ["Workflow Modeling", "ERD & Data Architecture", "Process Optimization"],
  },
  {
    icon: Code,
    title: "Modern Web & Application Engineering",
    titleId: "Rekayasa Web Modern & Arsitektur Aplikasi",
    color: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
    description:
      "Pembangunan platform web responsif dan skalabel dengan arsitektur bersih, performa cepat, dan standar keamanan produksi teruji.",
    descriptionEn:
      "Engineering resilient web platforms with clean architecture, sub-second latency, and production-tested security standards.",
    specs: ["Full-Stack Next.js & Laravel", "Type-Safe Contracts", "Sub-Second Speed"],
  },
  {
    icon: Zap,
    title: "Data-Driven Marketing & Growth Strategy",
    titleId: "Strategi Pertumbuhan & Pemasaran Berbasis Data",
    color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    description:
      "Perancangan funnel konversi, eksekusi iklan digital berbayar (Meta/Google), dan optimasi performa kampanye berbasis analitik nyata.",
    descriptionEn:
      "Architecting conversion funnels, executing paid advertising campaigns (Meta/Google), and tuning performance through real data.",
    specs: ["Funnel Architecture", "ROAS Optimization", "Conversion Tracking"],
  },
  {
    icon: Layers,
    title: "Creative Direction & Content Systems",
    titleId: "Tata Kelola Konten & Arahan Kreatif",
    color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    description:
      "Membangun identitas merek yang kohesif, desain antarmuka pengguna UI/UX interaktif, serta produksi materi kreatif berdaya pikat tinggi.",
    descriptionEn:
      "Crafting cohesive brand identities, interactive UI/UX design systems, and compelling visual storytelling assets.",
    specs: ["UI/UX Design Systems", "Visual Storytelling", "Multimedia Production"],
  },
];

export const DEFAULT_ETHOS = {
  quoteEn: "Systems must be engineered with architectural discipline, designed with human intuition, and measured by real business velocity.",
  quoteId: "Sistem harus direkayasa dengan disiplin arsitektur, dirancang dengan intuisi manusia, dan diukur melalui akselerasi bisnis nyata.",
  author: "Devan Ramiro Putra, Tjen",
  tagEn: "Architectural Ethos & Philosophy",
  tagId: "Filosofi & Etos Arsitektur",
};

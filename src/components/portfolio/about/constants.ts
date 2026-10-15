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
    color: "text-[#8f663c] dark:text-[#e9bf93] bg-[#C29B72]/10 border-[#C29B72]/25",
    description:
      "Dekomposisi proses bisnis kompleks menjadi alur kerja terstruktur (BPMN), perancangan relasi data efisien, dan eliminasi bottleneck operasional.",
    specs: ["Workflow Modeling", "ERD & Data Architecture", "Process Optimization"],
  },
  {
    icon: Code,
    title: "Modern Web & Application Engineering",
    color: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
    description:
      "Pembangunan platform web responsif dan skalabel dengan arsitektur bersih, performa cepat, dan standar keamanan produksi teruji.",
    specs: ["Full-Stack Next.js & Laravel", "Type-Safe Contracts", "Sub-Second Speed"],
  },
  {
    icon: Zap,
    title: "Data-Driven Marketing & Growth Strategy",
    color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    description:
      "Perancangan funnel konversi, eksekusi iklan digital berbayar (Meta/Google), dan optimasi performa kampanye berbasis analitik nyata.",
    specs: ["Funnel Architecture", "ROAS Optimization", "Conversion Tracking"],
  },
  {
    icon: Layers,
    title: "Creative Direction & Content Systems",
    color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    description:
      "Membangun identitas merek yang kohesif, desain antarmuka pengguna UI/UX interaktif, serta produksi materi kreatif berdaya pikat tinggi.",
    specs: ["UI/UX Design Systems", "Visual Storytelling", "Multimedia Production"],
  },
];

import type { CollaborationNoteItem } from "./types";

export const PROJECT_TYPES_EN = [
  "Web Application",
  "ERP / Internal System",
  "UI/UX Engineering",
  "Technical Advisory",
  "Other",
];

export const PROJECT_TYPES_ID = [
  "Aplikasi Web",
  "Sistem ERP / Bisnis",
  "Rekayasa UI/UX",
  "Konsultasi Teknis",
  "Lainnya",
];

export const COLLABORATION_NOTES_EN: CollaborationNoteItem[] = [
  {
    step: "01",
    title: "Clear Scoping",
    desc: "Every project starts with defining clear architecture, database schema, and delivery milestones.",
  },
  {
    step: "02",
    title: "Iterative Sprints",
    desc: "Weekly demos, staging previews, and transparent progress updates throughout development.",
  },
  {
    step: "03",
    title: "Production Handover",
    desc: "Thorough testing, deployment to production infrastructure, and post-launch stability support.",
  },
];

export const COLLABORATION_NOTES_ID: CollaborationNoteItem[] = [
  {
    step: "01",
    title: "Perencanaan Terukur",
    desc: "Setiap proyek diawali dengan penetapan arsitektur sistem, skema data, dan milestone yang jelas.",
  },
  {
    step: "02",
    title: "Sprint Berkala",
    desc: "Demo kemajuan bertahap, staging preview langsung, dan transparansi progres selama pengerjaan.",
  },
  {
    step: "03",
    title: "Serah Terima Produksi",
    desc: "Pengujian menyeluruh, deployment ke infrastruktur produksi, dan dukungan stabilitas pasca-rilis.",
  },
];

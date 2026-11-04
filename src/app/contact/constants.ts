import type { CollaborationNoteItem } from "./types";

export interface ContactTopicItem {
  id: string;
  label: string;
}

export const CONTACT_TOPICS_EN: ContactTopicItem[] = [
  { id: "Full-Time", label: "Full-Time Opportunities" },
  { id: "Architecture", label: "Systems Architecture Consulting" },
  { id: "Collaboration", label: "Open Project Collaboration" },
  { id: "Other", label: "General Inquiries & Other" },
];

export const CONTACT_TOPICS_ID: ContactTopicItem[] = [
  { id: "Full-Time", label: "Peluang Kerja Penuh Waktu" },
  { id: "Architecture", label: "Konsultasi Arsitektur Sistem" },
  { id: "Collaboration", label: "Kolaborasi Proyek Terbuka" },
  { id: "Other", label: "Lainnya / Diskusi Lepas" },
];

export interface ContactPolicyItem {
  step: string;
  title: string;
  desc: string;
  icon: "timer" | "video" | "lock";
}

export const COLLABORATION_FAQ_EN: ContactPolicyItem[] = [
  {
    step: "01",
    title: "1. Communication SLA",
    desc: "All incoming correspondence is sorted and reviewed manually each business morning. Initial acknowledgment and schedule availability are provided within 1 business day (< 24 hours).",
    icon: "timer",
  },
  {
    step: "02",
    title: "2. Discussion Format",
    desc: "Initial sync is conducted via a 30-minute virtual session (Google Meet / Zoom), or asynchronously via structured technical briefs with architecture memos.",
    icon: "video",
  },
  {
    step: "03",
    title: "3. Confidentiality & Mutual NDA",
    desc: "Strict confidentiality observed for pre-recruitment discussions, proprietary codebases, and strategic roadmaps. Formal mutual NDA execution readily supported before deep technical audits.",
    icon: "lock",
  },
];

export const COLLABORATION_FAQ_ID: ContactPolicyItem[] = [
  {
    step: "01",
    title: "1. SLA Respons Komunikasi",
    desc: "Semua korespondensi masuk disortir secara manual setiap pagi hari kerja. Konfirmasi awal dan ketersediaan waktu diberikan dalam waktu 1 hari kerja (maksimal 24 jam).",
    icon: "timer",
  },
  {
    step: "02",
    title: "2. Format & Saluran Diskusi",
    desc: "Diskusi awal difasilitasi melalui sinkronisasi virtual (Google Meet / Zoom) selama 30 menit, atau asinkron via email teknis terstruktur dengan memo arsitektur tertulis.",
    icon: "video",
  },
  {
    step: "03",
    title: "3. Kerahasiaan & NDA",
    desc: "Sangat menghormati kerahasiaan diskusi pra-rekrutmen, kode sumber proprietary, serta roadmap strategis perusahaan. Bersedia menandatangani NDA formal sebelum penelaahan mendalam.",
    icon: "lock",
  },
];

// Backward-compatibility aliases
export const PROJECT_TYPES_EN = CONTACT_TOPICS_EN.map((t) => t.label);
export const PROJECT_TYPES_ID = CONTACT_TOPICS_ID.map((t) => t.label);
export const COLLABORATION_NOTES_EN: CollaborationNoteItem[] = COLLABORATION_FAQ_EN.map((f) => ({
  step: f.step,
  title: f.title,
  desc: f.desc,
}));
export const COLLABORATION_NOTES_ID: CollaborationNoteItem[] = COLLABORATION_FAQ_ID.map((f) => ({
  step: f.step,
  title: f.title,
  desc: f.desc,
}));

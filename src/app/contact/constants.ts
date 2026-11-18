import type {
  CollaborationNoteItem,
  ContactTopicItem,
  ContactPolicyItem,
  ContactAccordionFaqItem,
} from "./types";

export type { ContactTopicItem, ContactPolicyItem, ContactAccordionFaqItem };

export const CONTACT_TOPICS_ID: ContactTopicItem[] = [
  {
    id: "Career",
    label: "Peluang Karier & Rekrutmen",
    description:
      "Penawaran peran Full-time, Kontrak, atau Remote (Software Engineer, System Analyst, IT Specialist, dll.).",
  },
  {
    id: "Development",
    label: "Pengembangan Sistem & Web App",
    description:
      "Pembangunan aplikasi web, sistem ERP/CRM internal, dashboard operasional, atau digitalisasi proses bisnis.",
  },
  {
    id: "Consulting",
    label: "Konsultasi Alur Bisnis & Arsitektur Data",
    description:
      "Audit proses bisnis, pemodelan database, pemilihan arsitektur, atau integrasi API sistem informasi.",
  },
  {
    id: "Collaboration",
    label: "Kemitraan & Kolaborasi Proyek",
    description:
      "Kolaborasi antar-pengembang, proyek open-source, atau subkontrak modul spesifik.",
  },
  {
    id: "Other",
    label: "Lainnya / Diskusi Santai",
    description:
      "Undangan sesi berbagi/webinar, networking profesional, atau eksplorasi ide di luar kategori di atas.",
  },
];

export const CONTACT_TOPICS_EN: ContactTopicItem[] = [
  {
    id: "Career",
    label: "Career Opportunities & Recruitment",
    description:
      "Full-time, contract, or remote roles (Software Engineer, Systems Analyst, IT Specialist, etc.).",
  },
  {
    id: "Development",
    label: "Systems & Web Application Development",
    description:
      "Custom web applications, internal ERP/CRM solutions, operational dashboards, or workflow digitization.",
  },
  {
    id: "Consulting",
    label: "Business Workflow & Data Architecture Consulting",
    description:
      "Process audits, relational database modeling, architecture evaluation, or enterprise API integrations.",
  },
  {
    id: "Collaboration",
    label: "Partnership & Project Collaboration",
    description:
      "Engineering co-development, open-source initiatives, or specialized subcontracting modules.",
  },
  {
    id: "Other",
    label: "General Inquiries & Informal Discussions",
    description:
      "Speaking/webinar invitations, professional networking, or brainstorming ideas beyond standard tracks.",
  },
];

export const COLLABORATION_POLICY_ID: ContactPolicyItem[] = [
  {
    step: "01",
    title: "SLA Respons Komunikasi",
    desc: "Seluruh pesan masuk disortir dan ditinjau setiap hari kerja. Tanggapan awal terkait ketersediaan waktu atau minat kolaborasi akan diberikan dalam 1x24 jam kerja.",
    icon: "timer",
  },
  {
    step: "02",
    title: "Format Penjajakan Awal",
    desc: "Diskusi eksplorasi difasilitasi secara asinkron via email terstruktur atau temu virtual singkat (Google Meet / Zoom 20-30 menit) guna memetakan keselarasan objektif sebelum masuk ke fase teknis.",
    icon: "video",
  },
  {
    step: "03",
    title: "Kerahasiaan & Integritas Data (NDA)",
    desc: "Keamanan alur bisnis dan data internal Anda terjamin. Saya bersedia menandatangani dokumen kerahasiaan formal (NDA) sebelum informasi strategis atau kode sumber dibahas lebih jauh.",
    icon: "lock",
  },
  {
    step: "04",
    title: "Kesiapan Informasi (Brief Efektif)",
    desc: "Sangat disarankan menyertakan ringkasan kebutuhan utama, seperti deskripsi peran, alur masalah sistem yang ingin dipecahkan, atau estimasi target waktu, agar diskusi dapat langsung terarah pada solusi konkret.",
    icon: "brief",
  },
];

export const COLLABORATION_POLICY_EN: ContactPolicyItem[] = [
  {
    step: "01",
    title: "Communication SLA",
    desc: "All incoming inquiries are sorted and reviewed every business day. Initial feedback regarding availability and collaboration interest is provided within 24 business hours.",
    icon: "timer",
  },
  {
    step: "02",
    title: "Initial Discovery Format",
    desc: "Discovery sessions are facilitated asynchronously via structured technical briefs or a concise 20-30 minute virtual sync (Google Meet / Zoom) to map objective alignment before technical execution.",
    icon: "video",
  },
  {
    step: "03",
    title: "Confidentiality & Data Integrity (NDA)",
    desc: "The integrity of your internal business workflows and data is strictly safeguarded. I am prepared to sign a formal mutual Non-Disclosure Agreement (NDA) before strategic architectures or source code are explored.",
    icon: "lock",
  },
  {
    step: "04",
    title: "Information Readiness (Effective Brief)",
    desc: "Providing a clear overview of your core requirements, such as role expectations, system workflows to address, or estimated milestones, is strongly encouraged to direct discussions toward concrete solutions immediately.",
    icon: "brief",
  },
];

export const CONTACT_ACCORDION_FAQ_ID: ContactAccordionFaqItem[] = [
  {
    id: "roles",
    question: "Posisi atau peran apa yang paling relevan untuk ditawarkan kepada Anda?",
    answer:
      "Keahlian utama saya berada pada irisan antara pemahaman proses bisnis dan rekayasa perangkat lunak modern. Peran yang paling ideal mencakup Full-Stack Developer, Backend Engineer, System Analyst, dan Information Systems Specialist. Saya juga sangat terbuka untuk peran rekayasa perangkat lunak spesifik lainnya yang selaras dengan tantangan teknis dan pertumbuhan profesional.",
  },
  {
    id: "work-mode",
    question: "Apakah Anda terbuka untuk sistem kerja Remote, Hybrid, atau On-site?",
    answer:
      "Saya sangat mengutamakan efisiensi kerja Remote berbasis manajemen tugas terukur dan komunikasi asinkron. Namun, untuk skema Hybrid atau pertemuan tatap muka berkala (On-site), opsi ini tetap terbuka untuk didiskusikan bergantung pada domisili, skala komitmen kerja, dan urgensi proyek.",
  },
  {
    id: "scope-flexibility",
    question: "Apakah Anda dapat mengerjakan proyek di luar cakupan Sistem Informasi konvensional?",
    answer:
      "Ya. Sebagai lulusan/praktisi Sistem Informasi, pendekatan fundamental saya berfokus pada pemecahan masalah secara terstruktur melalui teknologi. Saya memiliki fleksibilitas tinggi dalam mempelajari serta mengadopsi framework maupun tech stack baru sesuai dengan kebutuhan problem yang dihadapi. Apabila suatu kebutuhan berada di luar kapasitas inti saya, hal tersebut akan saya sampaikan secara transparan sejak awal diskusi.",
  },
  {
    id: "lifecycle",
    question: "Apakah Anda menangani proyek dari tahap analisis hingga deployment ke produksi?",
    answer:
      "Benar. Layanan end-to-end mencakup seluruh siklus pengembangan perangkat lunak (SDLC): mulai dari identifikasi kebutuhan pengguna (requirements gathering), perancangan skema database, implementasi logika backend dan antarmuka web, hingga pengujian dan deployment ke server cloud atau hosting produksi lengkap dengan dokumentasi operasional.",
  },
  {
    id: "workflow",
    question: "Bagaimana alur kerja standar jika kita memulai kerja sama proyek baru?",
    answer:
      "Alur kerja terbagi dalam 4 fase: diskusi awal (discovery) untuk membedah alur sistem dan batasan teknis, penyusunan dokumen ruang lingkup (SOW) dengan estimasi jadwal bertahap, pengembangan iteratif dengan demo berkala, serta pengujian menyeluruh, deployment ke server produksi, dan serah terima dokumentasi operasional.",
  },
  {
    id: "rates",
    question: "Bagaimana penentuan skema tarif dan termin pembayaran untuk proyek lepas?",
    answer:
      "Biaya proyek dihitung secara transparan berdasarkan kompleksitas logika bisnis, fitur yang dikembangkan, dan target waktu peluncuran. Pembayaran umumnya dibagi menjadi termin berbasis pencapaian milestone yang jelas: misalnya Uang Muka (Down Payment) untuk inisiasi arsitektur, termin kedua setelah modul utama selesai diuji, dan pelunasan saat sistem diserahterimakan sepenuhnya (handover).",
  },
];

export const CONTACT_ACCORDION_FAQ_EN: ContactAccordionFaqItem[] = [
  {
    id: "roles",
    question: "What positions or roles are most relevant to propose to you?",
    answer:
      "My core strength lies at the intersection of enterprise business logic and modern software engineering. Ideal roles include Full-Stack Developer, Backend Engineer, Systems Analyst, and Information Systems Specialist. I am also receptive to specialized software engineering positions that align with challenging technical problems and professional growth.",
  },
  {
    id: "work-mode",
    question: "Are you open to Remote, Hybrid, or On-site work arrangements?",
    answer:
      "I prioritize Remote efficiency driven by measurable milestones and asynchronous communication. However, Hybrid or periodic on-site syncs remain open for discussion depending on location, engagement scale, and strategic project urgency.",
  },
  {
    id: "scope-flexibility",
    question: "Can you tackle projects outside conventional Information Systems scopes?",
    answer:
      "Yes. As an Information Systems practitioner, my foundational mindset centers on structured problem-solving through software. I maintain high agility in mastering and deploying modern frameworks or emerging stacks tailored to domain challenges. If a requirement exceeds my core competency, I communicate this transparently at the discovery stage.",
  },
  {
    id: "lifecycle",
    question: "Do you deliver end-to-end SDLC from requirements analysis to production deployment?",
    answer:
      "Yes. Complete end-to-end delivery spans the full software development lifecycle: from requirements gathering and relational schema design to backend API implementation, frontend UI engineering, rigorous automated testing, production cloud deployment, and comprehensive operational documentation.",
  },
  {
    id: "workflow",
    question: "What is your standard engagement workflow when starting a new project?",
    answer:
      "Engagements follow 4 structured phases: an initial discovery sync to align on system logic and technical constraints, a detailed scope of work (SOW) defining milestone estimates, iterative development with periodic staging demos, and finally automated testing, production deployment, and operational handover.",
  },
  {
    id: "rates",
    question: "How are project rates and payment milestone terms determined for contract work?",
    answer:
      "Project costs are calculated transparently based on system complexity, architecture scope, and target release schedules. Payments are structured across milestone-driven deliverables: typically an initial Down Payment for architecture setup, an interim payment upon core feature validation, and final settlement upon complete handover and deployment.",
  },
];

// Backward-compatibility aliases
export const COLLABORATION_FAQ_ID = COLLABORATION_POLICY_ID;
export const COLLABORATION_FAQ_EN = COLLABORATION_POLICY_EN;
export const PROJECT_TYPES_EN = CONTACT_TOPICS_EN.map((t) => t.label);
export const PROJECT_TYPES_ID = CONTACT_TOPICS_ID.map((t) => t.label);
export const COLLABORATION_NOTES_EN: CollaborationNoteItem[] = COLLABORATION_POLICY_EN.map((f) => ({
  step: f.step,
  title: f.title,
  desc: f.desc,
}));
export const COLLABORATION_NOTES_ID: CollaborationNoteItem[] = COLLABORATION_POLICY_ID.map((f) => ({
  step: f.step,
  title: f.title,
  desc: f.desc,
}));

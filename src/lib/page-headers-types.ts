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
    tag: "Profile & Work Ethic",
    tagId: "Profil & Prinsip Kerja",
    heading: "Information Systems rigor paired with multimedia craft and disciplined execution.",
    headingId:
      "Ketelitian analisis Sistem Informasi yang dipadukan dengan kepekaan visual multimedia dan eksekusi tuntas.",
    subheading:
      "Information Systems graduate (Cum Laude, GPA 3.93) and BNSP-certified 3D visual practitioner building structured ERP platforms, full-stack web applications, and clear user interfaces.",
    subheadingId:
      "Lulusan S1 Sistem Informasi (Cum Laude, IPK 3,93) dan pemegang sertifikasi BNSP 3D Illustration Artist yang membangun sistem ERP terstruktur, aplikasi web full-stack, serta antarmuka pengguna yang jernih dan terukur.",
    badge: null,
    badgeId: null,
  },
  process: {
    pageKey: "process",
    tag: "Workflow & Discipline",
    tagId: "Alur Kerja & Disiplin Eksekusi",
    heading: "From verified operational data to clean, finished production software.",
    headingId: "Dari akurasi data operasional hingga perangkat lunak produksi yang rapi dan tuntas.",
    subheading:
      "Every phase follows clear data verification, relational modeling, clean interface prototyping, and thorough testing before release.",
    subheadingId:
      "Setiap tahapan bertumpu pada verifikasi data sebelum mengambil keputusan, pemodelan relasi yang rapi, desain antarmuka yang jelas, serta pengujian menyeluruh sebelum rilis.",
    badge: null,
    badgeId: null,
  },
  projects: {
    pageKey: "projects",
    tag: "Selected Works & Systems",
    tagId: "Karya & Sistem Produksi",
    heading: "Production web platforms and B2B operational systems built end to end.",
    headingId: "Sistem web produksi dan platform operasional B2B yang dirancang hingga tuntas.",
    subheading:
      "Real-world implementations spanning a 40-module enterprise ERP architecture with over 100 relational tables and an automated reservation and payment platform.",
    subheadingId:
      "Implementasi nyata di dunia industri, mulai dari arsitektur ERP terpusat dengan 40 modul dan lebih dari 100 tabel relasional hingga sistem reservasi dan pembayaran terintegrasi.",
    badge: null,
    badgeId: null,
  },
  "case-studies": {
    pageKey: "case-studies",
    tag: "Selected Works & Systems",
    tagId: "Karya & Sistem Produksi",
    heading: "Production web platforms and B2B operational systems built end to end.",
    headingId: "Sistem web produksi dan platform operasional B2B yang dirancang hingga tuntas.",
    subheading:
      "Real-world implementations spanning a 40-module enterprise ERP architecture with over 100 relational tables and an automated reservation and payment platform.",
    subheadingId:
      "Implementasi nyata di dunia industri, mulai dari arsitektur ERP terpusat dengan 40 modul dan lebih dari 100 tabel relasional hingga sistem reservasi dan pembayaran terintegrasi.",
    badge: null,
    badgeId: null,
  },
  experience: {
    pageKey: "experience",
    tag: "Track Record & Foundations",
    tagId: "Rekam Jejak & Fondasi",
    heading: "From multimedia craft and robotics to production ERP engineering.",
    headingId: "Dari fondasi multimedia dan robotika menuju rekayasa sistem ERP produksi.",
    subheading:
      "A chronological record of full-stack web engineering, enterprise workflow digitalization, Cum Laude academic honors in Information Systems, and student leadership.",
    subheadingId:
      "Rekam jejak kronologis pengembangan web full-stack, digitalisasi alur kerja bisnis, pencapaian akademik Cum Laude (IPK 3,93), serta kepemimpinan organisasi mahasiswa.",
    badge: null,
    badgeId: null,
  },
  contact: {
    pageKey: "contact",
    tag: "Direct Channels & Collaboration",
    tagId: "Kontak & Kolaborasi Profesional",
    heading: "Open for engineering roles, systems analysis, and full-stack web collaboration.",
    headingId:
      "Terbuka untuk peran software engineering, analisis sistem, dan kolaborasi pengembangan web.",
    subheading:
      "Reach out directly for full-time opportunities, ERP and web system consulting, or structured technical discussions. Every inquiry is answered clearly and respectfully.",
    subheadingId:
      "Hubungi langsung untuk peluang karier penuh waktu, konsultasi arsitektur sistem dan aplikasi web, atau diskusi proyek teknis dengan komunikasi yang jelas, sopan, dan terarah.",
    badge: null,
    badgeId: null,
  },
  certificates: {
    pageKey: "certificates",
    tag: "Verified Credentials & HAKI",
    tagId: "Sertifikasi, Kompetensi & HAKI",
    heading:
      "National vocational licenses, technical coursework, intellectual property, and language scores.",
    headingId:
      "Sertifikasi kompetensi nasional, pelatihan teknis, HAKI Kemenkumham, dan kemahiran bahasa.",
    subheading:
      "Documented credentials spanning BNSP 3D Illustration, APTI Motion Graphic, Dicoding software and SQL tracks, HAKI book copyright, robotics awards, TOEFL ITP, and IELC English fluency.",
    subheadingId:
      "Arsip kredensial resmi yang mencakup sertifikasi BNSP 3D Illustration, APTI Motion Graphic, kelas pemrograman & SQL Dicoding, HAKI buku Kemenkumham, prestasi robotika, serta TOEFL ITP dan IELC.",
    badge: null,
    badgeId: null,
  },
  activities: {
    pageKey: "activities",
    tag: "Leadership & Academic Service",
    tagId: "Kepemimpinan & Kontribusi Akademik",
    heading:
      "Student executive leadership, national event direction, and computer networking mentorship.",
    headingId: "Kepemimpinan organisasi kemahasiswaan, manajemen acara, dan pendampingan praktikum.",
    subheading:
      "Track record across BEM Faculty of Computer Science, FICPACT x INDODAX committee leadership, Computer Networking lab assistance, and cross-border academic exchange.",
    subheadingId:
      "Jejak kontribusi di BEM Fakultas Ilmu Komputer, kepanitiaan FICPACT x INDODAX, asisten dosen Jaringan Komputer, serta program pertukaran akademik internasional.",
    badge: null,
    badgeId: null,
  },
};

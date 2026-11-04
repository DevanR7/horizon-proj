import type { ExperienceItemDTO } from "./types";

export const FALLBACK_WORKS: ExperienceItemDTO[] = [
  {
    id: 101,
    type: "WORK",
    employmentType: "FULL_TIME",
    position: "Lead Distributed Systems Architect",
    institution: "Aether Financial Infrastructure",
    location: "Jakarta, Indonesia • Hybrid",
    startDate: new Date("2022-01-01").toISOString(),
    endDate: null,
    isCurrent: true,
    order: 0,
    description:
      "Memimpin arsitektur sistem pembayaran transaksi inti dengan throughput tinggi. Mengarahkan koordinasi rekayasa teknis lintas tim guna menjamin kepatuhan regulasi finansial nasional dan stabilitas sistem.\n\n- Mendesain ulang arsitektur monolitik ke microservices berbasis event-driven (Apache Kafka), memangkas latensi transaksi sebesar 35% pada beban puncak 12.000 TPS.\n- Mengurangi downtime tak terduga dengan implementasi zero-downtime deployment pipeline di Kubernetes cluster, mempertahankan ketersediaan 99.98% SLA.\n- Membina dan mengoordinasikan 6 engineer dalam standarisasi code review dan profiling alokasi memori runtime Go.",
  },
  {
    id: 102,
    type: "WORK",
    employmentType: "FULL_TIME",
    position: "Senior Full-Stack Engineer",
    institution: "Bukaloka Digital",
    location: "Bandung, Indonesia • On-site",
    startDate: new Date("2020-01-01").toISOString(),
    endDate: new Date("2021-12-31").toISOString(),
    isCurrent: false,
    order: 1,
    description:
      "Bertanggung jawab atas modernisasi antarmuka web marketplace ritel. Bekerja sama erat dengan desainer produk untuk menghadirkan pengalaman navigasi berkecepatan tinggi serta modularitas kode frontend.\n\n- Memimpin konstruksi design system internal modular di React & Next.js yang meningkatkan kecepatan delivery fitur baru hingga 40%.\n- Optimalisasi Core Web Vitals pada alur katalog produk: Largest Contentful Paint (LCP) diturunkan menjadi 1.4s.",
  },
  {
    id: 103,
    type: "WORK",
    employmentType: "INTERNSHIP",
    position: "Software Engineering Intern",
    institution: "Traveloka",
    location: "Jakarta, Indonesia • On-site",
    startDate: new Date("2019-01-01").toISOString(),
    endDate: new Date("2019-12-31").toISOString(),
    isCurrent: false,
    order: 2,
    description:
      "Berpartisipasi aktif dalam squad pembayaran tiket transportasi dan akomodasi. Terlibat langsung dalam integrasi gateway mitra perbankan dan optimalisasi basis data relasional.\n\n- Mengembangkan modul rekonsiliasi otomatis transaksi pembayaran perbankan dengan microservices berbasis Spring Boot.\n- Profiling query SQL lambat pada skema log pembayaran, mereduksi execution time hingga 45%.",
  },
];

export const FALLBACK_EDUCATION: ExperienceItemDTO[] = [
  {
    id: 201,
    type: "EDUCATION",
    position: "Sarjana Komputer (S.Kom) — Teknik Informatika",
    institution: "Institut Teknologi Bandung (ITB)",
    location: "Bandung, Jawa Barat",
    startDate: new Date("2016-08-01").toISOString(),
    endDate: new Date("2020-07-31").toISOString(),
    isCurrent: false,
    order: 0,
    description:
      "Fokus Spesialisasi: Rekayasa Perangkat Lunak, Sistem Terdistribusi, dan Analisis Kompleksitas Algoritma. Lulus dengan predikat Cum Laude (IPK 3.82 / 4.00).\n\nJudul Tugas Akhir: “Rancang Bangun Mekanisme Konsensus Berbasis Raft Terdistribusi untuk Replikasi Data Transaksi Keuangan dengan Toleransi Kegagalan Jaringan.”",
  },
  {
    id: 202,
    type: "EDUCATION",
    position: "Peminatan MIPA (Matematika & IPA)",
    institution: "SMA Negeri 3 Bandung",
    location: "Bandung, Jawa Barat",
    startDate: new Date("2013-07-01").toISOString(),
    endDate: new Date("2016-06-30").toISOString(),
    isCurrent: false,
    order: 1,
    description:
      "Lulus dengan predikat sangat memuaskan. Aktif dalam klub olimpiade komputer (Informatika) dan tim robotika sekolah perwakilan Jawa Barat.",
  },
];

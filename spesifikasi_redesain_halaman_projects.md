# Spesifikasi Redesain: Halaman Proyek & Studi Kasus Mendalam (`/projects` & `/projects/[slug]`)

> **Dokumen Spesifikasi Teknis & Panduan Desain**  
> **Status:** Rekomendasi Siap Eksekusi  
> **Pedoman Acuan:** `DESIGN_GUIDELINES.md`, `skills/antislop/SKILL.md`, `skills/antislop-ui/SKILL.md`  
> **Filosofi:** *"Quiet, Clean, and Architecturally Informative."* Portofolio *software engineer* kelas dunia menyajikan kedalaman rekayasa, keputusan arsitektur, dan dampak bisnis nyata—bukan sekadar galeri tangkapan layar dengan ornamen badge berlapis.

---

## 1. Diagnosis & Temuan pada Implementasi Saat Ini

### A. Halaman Katalog Proyek (`/projects`)
1. **Proliferasi Badge pada Thumbnail Kartu (`ProjectGridCard.tsx`)**:
   - Di atas thumbnail gambar saat ini menempel hingga 4 elemen melayang sekaligus:
     - Kiri Atas: Kategori Proyek
     - Kanan Atas: Metrik Highlight (dengan dot hijau)
     - Kiri Bawah: Video Demo Badge
     - Kanan Bawah: Indikator Jumlah Layar (`X Screens`)
   - **Dampak:** Gambar tertutup oleh stiker dekoratif; kesan visual menjadi ramai dan menyerupai template AI generik (*Anti-Pola 2 di DESIGN_GUIDELINES.md*).
2. **Ambiguitas Alur Interaksi (Modal vs Permalinks)**:
   - Mengklik thumbnail gambar membuka pop-up modal (`ProjectDetailModal`), sementara mengklik judul teks membuka halaman penuh `/projects/[slug]`.
   - Pengunjung dan calon perekrut bingung menentukan alur mana yang menjadi representasi utama dari proyek.
3. **Filter Toolbar yang Memakan Banyak Ruang Vertikal**:
   - Di layar tablet dan ponsel, strip kategori dan pill filter teknologi menumpuk sehingga konten kartu proyek terdorong ke bawah *fold*.

### B. Halaman Studi Kasus Penuh (`/projects/[slug]`)
1. **Narasi Terlalu Dangkal untuk *Senior Engineer / Systems Architect***:
   - Saat ini halaman detail hanya merender satu blok teks deskripsi (`project.fullDesc`) tanpa pemisahan struktur rekayasa yang jelas.
   - Perekrut atau klien potensial mencari: *Apa masalah bisnisnya? Mengapa arsitektur ini dipilih? Apa tantangan konkurensi/latensinya? Bagaimana hasil terukurnya?*
2. **Ketiadaan Ringkasan Spesifikasi (*Project Vitals / Quick Facts*)**:
   - Informasi penting seperti Peran (*Role/Responsibility*), Durasi Proyek, Tipe Klien/Organisasi, dan Platform tidak terangkum secara rapi.
3. **Ketiadaan Navigasi Lanjutan (*Previous / Next Project Footer*)**:
   - Setelah selesai membaca satu studi kasus, pembaca terhenti dan harus menekan tombol kembali ke daftar proyek. Tidak ada kontinuitas eksplorasi.
4. **Navigasi Hirarkis (Breadcrumbs)**:
   - Belum memiliki breadcrumb semantik (`Beranda / Proyek / [Nama Proyek]`) yang memperjelas kedalaman halaman dan memperkuat SEO.

---

## 2. Cetak Biru Solusi Redesain

```
┌────────────────────────────────────────────────────────────────────────┐
│                        HALAMAN KATALOG (/projects)                     │
├────────────────────────────────────────────────────────────────────────┤
│ • Header Editorial Ringkas + Pencarian Cepat (Shortcut `/`)            │
│ • Filter Bar Kompak: Kategori Utama + Dropdown/Pill Stack Ramping      │
│ • Kartu Proyek Bersih: Visual Bebas Stiker, Metadata Berada di Body    │
│ • Interaksi Tegas: Kartu Utama → /projects/[slug]                      │
│   (Tersedia tombol sekunder "Quick Peek" modal jika hanya ingin intip) │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │ Klik Kartu
                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    HALAMAN STUDI KASUS (/projects/[slug])               │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Breadcrumbs Navigasi: Beranda / Proyek / [Nama Proyek]             │
│ 2. Hero Studi Kasus: Judul, Subheadline, Aksi Tautan (Live & Repo)     │
│ 3. Project Vitals Bar: Peran, Durasi, Klien/Konteks, Platform, Stack   │
│ 4. Media Center: Interactive Preview (Video / Carousel Screenshot)     │
│ 5. Narasi Rekayasa Terstruktur (Modular Tabs / Sections):               │
│    ├── 01. Konteks & Masalah Bisnis (Problem Statement)               │
│    ├── 02. Keputusan Arsitektur & Skema Sistem (Architecture)         │
│    ├── 03. Tantangan Rekayasa & Solusi Nyata (Engineering Challenges) │
│    └── 04. Dampak Kuantitatif & Hasil Terukur (Impact & Metrics)      │
│ 6. Galeri Fitur Kunci dengan Keterangan Fungsional (Feature Deep Dive) │
│ 7. Sticky Floating Bar / Quick Actions (Salin Tautan, Buka Demo)       │
│ 8. Navigasi Proyek Sebelumnya / Selanjutnya (Next & Prev Navigator)    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Rincian Fitur & Komponen Baru

### Modul A: Penyempurnaan Katalog (`/projects`)
1. **Restrukturisasi Kartu (`ProjectGridCard.tsx` & `ProjectShowcaseCard.tsx`)**:
   - **Visual Bersih**: Hapus tumpukan badge dari atas gambar. Biarkan thumbnail gambar tampil bersih dengan rasio aspek 16:9 atau 16:10 yang konsisten.
   - **Penempatan Metadata**: Tempatkan Kategori dan Metrik Highlight di dalam badan kartu (*card body*) tepat di atas judul proyek, menggunakan tipografi monospace yang tenang dan kontras rasio WCAG AA.
   - **Tautan Jelas**: Seluruh kartu menjadi tautan semantik ke `/projects/[slug]` untuk alur penjelajahan alami. Sediakan tombol *"Pratinjau Cepat"* (*icon eye*) bagi pengunjung yang ingin membuka modal pop-up.

2. **Penyederhanaan Toolbar Filter (`ProjectsFilterToolbar.tsx`)**:
   - Desain tata letak yang lebih ramping: Kategori tab dengan indikator garis bawah aktif yang halus, search bar terintegrasi dengan tombol shortcut `/` (tekan `/` langsung fokus ke search), dan dropdown teknologi yang hemat ruang di mobile.

---

### Modul B: Arsitektur Halaman Studi Kasus (`/projects/[slug]`)
Halaman studi kasus akan menggunakan tata letak editorial modern yang memadukan kedalaman teknis dan kenyamanan membaca:

1. **Breadcrumbs Semantik & Header**:
   - Breadcrumbs: `Beranda / Karya & Proyek / [Judul Proyek]`
   - Badge kategori tenang (tanpa warna neon) dan tanggal/tahun rilis.
   - Judul H1 tegas dengan subdeskripsi yang menjelaskan nilai bisnis sistem.
   - Tombol aksi primer (*Kunjungi Aplikasi / Live Demo*) dan tombol sekunder (*Kode Sumber / GitHub*).

2. **Bilah Spesifikasi Ringkas (*Project Vitals Strip*)**:
   - Grid 4 kolom horizontal yang memuat:
     - **Peran / Tanggung Jawab:** (Contoh: *Lead Systems Architect & Full-Stack Developer*)
     - **Periode / Waktu:** (Contoh: *Q2 2024 — Selesai*)
     - **Klien / Organisasi:** (Contoh: *Internal Enterprise / Klien Industri*)
     - **Platform Target:** (Contoh: *Web App, Mobile Responsive, Cloud Native*)

3. **Media Showcase (Video / Interactive Carousel)**:
   - Penampil media utama beresolusi tinggi dengan rasio 16:9.
   - Dukungan video embed (YouTube/Loom) atau pemutar video native.
   - Thumbnail strip interaktif di bagian bawah untuk berpindah antar tangkapan layar.

4. **Struktur Narasi Studi Kasus 4 Bab (*The 4-Pillar Narrative*)**:
   - **Bab 1 — Latar Belakang & Masalah Bisnis (*Problem Statement*)**:
     Menjelaskan kondisi sebelum sistem ada, inefisiensi manual, risiko keamanan, atau batas skalabilitas yang dihadapi.
   - **Bab 2 — Keputusan Arsitektur & Pemilihan Teknologi (*Architecture & Tech Stack*)**:
     Mengapa teknologi tertentu dipilih, bagaimana aliran data dirancang, pola state management, dan pemisahan lapisan frontend/backend.
   - **Bab 3 — Tantangan Rekayasa & Solusi (*Engineering Challenges & Roadblocks*)**:
     Cerita nyata pemecahan masalah teknis: misal optimasi query SQL p95, konkurensi transaksi uang, *race condition*, atau integrasi API pihak ketiga.
   - **Bab 4 — Dampak Terukur & Hasil Nyata (*Impact & Metrics*)**:
     Data kuantitatif nyata: misal percepatan proses dari 45 menit menjadi 2 detik, pengurangan beban server 60%, zero downtime.

5. **Navigasi Sirkular (*Next / Previous Project Footer*)**:
   - Dua kartu navigasi di bagian bawah halaman studi kasus:
     - Kartu Kiri: `← Proyek Sebelumnya: [Judul Proyek A]`
     - Kartu Kanan: `Proyek Selanjutnya: [Judul Proyek B] →`
   - Memastikan pengunjung tidak menemui jalan buntu dan terus membaca karya Anda.

---

### Modul C: Dukungan Data & Kemudahan di Panel Admin
1. **100% Backward Compatible (Tanpa Mengubah Skema Prisma Database)**:
   - Field `fullDesc` pada tabel `Project` bertipe `@db.Text`.
   - Kita buat parser utilitas cerdas `src/lib/project-case-study.ts`:
     - Jika `fullDesc` berisi format JSON terstruktur (Bab 1, 2, 3, 4 + Vitals), parser merender tampilan 4-Pillar yang kaya.
     - Jika `fullDesc` masih berupa teks HTML/Markdown biasa (proyek lama), parser merender konten secara elegan tanpa merusak data yang ada.
2. **Form Admin yang Mudah Digunakan (`/admin/projects/[id]/edit`)**:
   - Menyediakan mode pengisian terstruktur di admin panel:
     - Input *Project Vitals* (Peran, Durasi, Klien, Platform).
     - Kolom Bab Masalah Bisnis, Arsitektur, Tantangan, dan Dampak.
     - Pilihan beralih antara "Editor Terstruktur (Studi Kasus)" dan "Editor Bebas (Markdown/HTML)".

---

## 4. Tahapan Rencana Eksekusi

| Fase | Fokus Pekerjaan | Berkas Utama yang Terlibat |
| :--- | :--- | :--- |
| **Fase 1** | **Penyempurnaan Halaman Indeks (`/projects`)**<br>• Bersihkan tumpukan badge pada thumbnail kartu.<br>• Pindahkan metadata kategori & metrik ke dalam body kartu.<br>• Rampingkan filter bar & pertegas link ke studi kasus penuh. | • `ProjectGridCard.tsx`<br>• `ProjectShowcaseCard.tsx`<br>• `ProjectsFilterToolbar.tsx`<br>• `ProjectsGrid.tsx` |
| **Fase 2** | **Arsitektur Halaman Studi Kasus (`/projects/[slug]`)**<br>• Buat modul utilitas parser data studi kasus (`project-case-study.ts`).<br>• Bangun komponen *Project Vitals Strip*, *4-Pillar Narrative Sections*, dan *Next/Prev Project Navigator*.<br>• Pasang Breadcrumbs semantik dan styling editorial modern. | • `src/lib/project-case-study.ts`<br>• `src/app/projects/[slug]/page.tsx`<br>• `ProjectCaseStudyClient.tsx`<br>• Komponen pendukung studi kasus |
| **Fase 3** | **Integrasi Panel Admin (`/admin/projects`)**<br>• Sediakan tab/mode studi kasus terstruktur di form proyek admin.<br>• Dukungan input *Project Vitals* dan 4 bab narasi dengan preview langsung. | • `src/app/admin/(dashboard)/projects/components/ProjectForm.tsx`<br>• `ProjectNarrativeSection.tsx` |

---

## 5. Kriteria Keberhasilan (*Verification & Quality Bar*)
1. Tidak ada tumpukan lebih dari 1 badge di atas gambar thumbnail kartu proyek.
2. Halaman `/projects/[slug]` menyajikan informasi teknis mendalam yang layak untuk level *Senior Engineer*.
3. Navigasi *Next/Prev* bekerja lancar dan dinamis antar proyek yang ada di database.
4. Data proyek lama tetap tampil sempurna (100% *backward-compatible*).
5. TypeScript lolos kompilasi tanpa error (`npx tsc --noEmit` code 0).

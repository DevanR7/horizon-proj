# Rencana Implementasi & Spesifikasi Redesain Halaman `/process` (Horizon Portfolio)

> **Untuk Pengerjaan Agentic:** Implementasi bertahap task-by-task. Mode Antislop aktif: *during (editorial monospace, grounded engineering aesthetic, no fake decorative fluff)*.

**Tujuan:** Merombak halaman `/process` dari tampilan grid 2x2 biasa menjadi sistem multi-view terpadu kelas atas (**Opsi 3: Kombinasi Multi-View**) dengan 3 mode: **Pipeline Flow (`timeline`)**, **Engineering Studio Workbench (`studio`)**, dan **System Telemetry Matrix (`matrix`)**, lengkap dengan kanvas cetak biru arsitektur interaktif (*Live Artifact Canvas*), cursor spotlight, dan keyboard hotkey navigation.

---

## 1. Arsitektur Komponen & Struktur File

```
src/app/process/
├── components/
│   ├── DynamicSpecDisplay.tsx         (Existing — diperbarui untuk kompatibilitas data)
│   ├── ProcessArtifactCanvas.tsx      (BARU — Kanvas interaktif cetak biru & luaran teknis per fase)
│   ├── ProcessBottomCta.tsx           (Existing — link ke /projects)
│   ├── ProcessFilterToolbar.tsx       (BARU — Segmented view switcher 3 mode & pencarian tooling)
│   ├── ProcessFlowClient.tsx          (REFACTOR — Orkestrator utama 3-mode view & keyboard navigation)
│   ├── ProcessHeroHeader.tsx          (Existing — header judul & deskripsi)
│   ├── ProcessMatrixView.tsx          (BARU — Tabel telemetri perbandingan 4 fase sistematis)
│   ├── ProcessPhaseDeepDive.tsx       (Existing / Refactor — rincian mendalam fase)
│   ├── ProcessRoadmapGrid.tsx         (Existing — fallback grid legacy jika diperlukan)
│   ├── ProcessSpotlightCard.tsx       (BARU — Wrapper spotlight radial kursor 120 FPS tanpa re-render)
│   ├── ProcessStudioView.tsx          (BARU — Layout split 2-kolom: Stepper navigasi + Live Artifact)
│   ├── ProcessTabsNav.tsx             (Existing / Disesuaikan untuk toolbar)
│   ├── ProcessTimelineView.tsx        (BARU — Jalur vertikal sekuensial dengan rel sirkuit & milestone)
│   ├── step-helpers.ts                (Existing — ikon dan parsing data)
│   └── index.ts                       (Barrel export)
├── constants.ts                       (Existing — disempurnakan dengan tooling stack & detail blueprint)
├── types.ts                           (REFACTOR — penambahan ProcessViewMode dan tipe artefak)
└── page.tsx                           (Server component — fetching data & revalidasi)
```

---

## 2. Rincian Mode Tampilan (3-in-1 Multi-View)

### Mode 1: Pipeline Flow (`timeline` — Default)
- **Jalur Sirkuit Vertikal (Sequential Conduit Rail):** Garis penghubung kontinu dari node `01` $\to$ `02` $\to$ `03` $\to$ `04`.
- **Spotlight Cards:** Kartu pada setiap fase dilengkapi pencahayaan radial kursor monokromatik halus.
- **Milestone & Tooling Pills:** Menampilkan badge milestone kelulusan fase (*Exit Criteria*) serta tumpukan alat konkret (*Figma, Prisma, TypeScript, Docker, dsb.*).
- **Expandable Live Blueprint:** Tombol *toggle* di dalam kartu untuk melihat visualisasi cetak biru (*artifact schematic*) langsung di tempat tanpa berpindah halaman.

### Mode 2: Engineering Studio Workbench (`studio`)
- **Layout Split 2-Kolom Berimbang:**
  - **Kolom Kiri (Interactive Stepper):** Indikator progres bernomor `01-04`, judul fase, estimasi bobot siklus, status aktif dengan animasi pegas (*spring motion*), dan panduan pintasan keyboard (`1`, `2`, `3`, `4`).
  - **Kolom Kanan (Live Engineering Artifact Canvas):** Kanvas interaktif yang merender artefak nyata sesuai fase:
    - **Fase 01 (Discovery):** *System Workflow Flowchart* (node alur: Pengguna $\to$ Auth & Context $\to$ Business Logic $\to$ Database Sink).
    - **Fase 02 (Architecture):** *Schema & API Contract Inspector* (kartu model relasional Prisma + spesifikasi request/response endpoint API).
    - **Fase 03 (Development):** *Git Branching & Quality Gates* (visualisasi pipeline branch Git, strict TypeScript compiler check, coverage tes).
    - **Fase 04 (Deployment):** *Production Telemetry Console* (status enclave produksi, latensi edge CDN, target uptime 99.98% SLA, dan automated rollback).

### Mode 3: System Telemetry Matrix (`matrix`)
- **Tabel Kepadatan Tinggi (CTO / Tech Lead Friendly):**
  - Kolom: `Fase & Tahapan`, `Fokus & Objektif Inti`, `Input Kebutuhan`, `Luaran Dokumen/Kode`, `Tech Stack & Tooling`, `Kriteria Kelulusan (Gate)`.
  - Memungkinkan calon klien atau perekrut teknis memindai seluruh metodologi kerja Anda dalam waktu kurang dari 15 detik.

---

## 3. Fitur Interaktivitas & Standar Antislop

1. **Keyboard Hotkeys:**
   - Menekan angka `1`, `2`, `3`, atau `4` otomatis berpindah ke fase tersebut.
   - Tombol panah $(\leftarrow, \rightarrow)$ untuk navigasi antar fase dalam mode studio.
2. **Search & Tooling Filtering:**
   - Filter pencarian cepat untuk memfilter fase berdasarkan kata kunci (contoh: cari `"Prisma"` atau `"Docker"`).
3. **Standar Antislop:**
   - Tanpa titik hijau berkedip dekoratif palsu.
   - Palet monokromatik editorial bersih dengan kontras tinggi.
   - Typografi Geist Sans dan Geist Mono terstruktur rapi.
   - Dukungan penuh dwibahasa (Bahasa Indonesia & English) menggunakan hook `useLanguage()`.

---

## 4. Rencana Kerja Bertahap (Execution Steps)

- [ ] **Langkah 1:** Perbarui `types.ts` dengan tipe `ProcessViewMode = "timeline" | "studio" | "matrix"` dan metadata artefak.
- [ ] **Langkah 2:** Perbarui `constants.ts` dengan data tooling dan konfigurasi blueprint default untuk setiap fase.
- [ ] **Langkah 3:** Buat komponen `ProcessSpotlightCard.tsx` untuk efek radial cursor illumination.
- [ ] **Langkah 4:** Buat komponen `ProcessArtifactCanvas.tsx` yang memvisualisasikan 4 jenis artefak teknis (Workflow, Schema, Git Pipeline, Telemetry).
- [ ] **Langkah 5:** Buat komponen `ProcessTimelineView.tsx` untuk tampilan alur bersambung sekuensial.
- [ ] **Langkah 6:** Buat komponen `ProcessStudioView.tsx` untuk tampilan split studio workbench.
- [ ] **Langkah 7:** Buat komponen `ProcessMatrixView.tsx` untuk tampilan tabel telemetri ringkas.
- [ ] **Langkah 8:** Buat komponen `ProcessFilterToolbar.tsx` dengan segmented switcher 3 mode dan filter pencarian.
- [ ] **Langkah 9:** Refaktor `ProcessFlowClient.tsx` untuk mengorkestrasi ketiga tampilan dengan transisi `motion/react` dan keyboard hotkeys.
- [ ] **Langkah 10:** Update barrel export `components/index.ts`.
- [ ] **Langkah 11:** Verifikasi penuh TypeScript (`npx tsc --noEmit`) dan build produksi Next.js (`npm run build`).

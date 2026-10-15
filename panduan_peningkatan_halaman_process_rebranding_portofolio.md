# Panduan Peningkatan Halaman `/process` & Rebranding Portofolio

Dokumen ini merangkum evaluasi UI/UX, penyelarasan *copywriting*, alternatif penamaan halaman proyek, serta rancangan interaksi khusus (*micro-interactions*) untuk halaman `/process` pada web portofolio **Project Horizon**.

---

## Bagian 1: Evaluasi & Peningkatan Halaman `/process`

### 1. Konsistensi Bahasa & Keselarasan Copywriting
* **Perbaikan *State* Multi-bahasa (i18n):**
  * **Masalah:** Indikator bahasa pada *navbar* berada di posisi **EN**, di mana *heading*, *sub-heading*, label *Deliverable*, dan tombol CTA menggunakan bahasa Inggris, namun judul serta deskripsi di dalam keempat kartu masih menggunakan bahasa Indonesia.
  * **Solusi:** Pastikan seluruh string di dalam komponen kartu terhubung dengan kamus lokalisasi (`en` / `id`) sehingga berubah secara dinamis mengikuti *toggle* bahasa yang aktif.
* **Penyelarasan Klaim *Sub-heading* dengan Isi Kartu:**
  * **Masalah:** *Sub-heading* mencantumkan istilah rekayasa sistem tingkat rendah (*"formal verification, automated chaos injection, and kernel-level observability"*), sedangkan isi keempat kartu menjelaskan siklus pengembangan web standar (perancangan skema database, integrasi API, komponen UI reaktif, dan konfigurasi domain SSL).
  * **Solusi:** Sesuaikan *sub-heading* agar lebih selaras dengan keandalan arsitektur aplikasi modern, integritas data, dan skalabilitas sistem.
  * **Contoh Alternatif Sub-heading (EN):** *"Eliminating guesswork in software delivery through structured system architecture, type-safe API contracts, automated testing, and reliable cloud deployment."*

### 2. Visualisasi Alur & Hierarki Antarmuka (UI/UX)
* **Konektor Visual Antar Fase:**
  * Tambahkan garis penghubung tipis, panah alur samar, atau *progress line* dari kartu `01` → `02` → `03` → `04` agar tata letak *grid* 2x2 terlihat sebagai siklus yang berkesinambungan, bukan daftar fitur yang terpisah.
* **Kontras *Badge* Fase:**
  * Tingkatkan kecerahan teks pada *badge* di pojok kanan atas setiap kartu (seperti `FASE I: SCOPING & ARCHITECTURE`) atau tambahkan sedikit aksen warna ungu muda agar lebih mudah dibaca di atas latar gelap.
* **Penyesuaian Ikon Kartu:**
  * **Fase 01 (Analisis & Desain Sistem):** Ikon kaca pembesar (`Search`) sudah sesuai, atau bisa menggunakan ikon `Compass` / `Network`.
  * **Fase 02 (Pengembangan Core & Integrasi API):** Ganti ikon perisai (`Shield`) menjadi ikon kode (`Code` / `</>`), `Layers`, atau `Terminal/CPU`.
  * **Fase 03 (Pengujian & Optimasi Performa):** Ikon petir (`Zap`) sudah sangat pas untuk merepresentasikan performa, atau bisa dikombinasikan dengan konsep `ShieldCheck`.
  * **Fase 04 (Deployment & Monitoring Produksi):** Ganti ikon dokumen (`FileText`) menjadi ikon `Rocket`, `CloudCog`, atau grafik aktivitas (`Activity` / `Pulse`).
* **Kejelasan Fungsi *Badge* "4-Phase Deterministic Flow":**
  * Karena posisi dan *pill border*-nya di sebelah kanan *sub-heading* membuatnya terlihat seperti tombol interaktif, ubah gayanya menjadi label informasi statis (tanpa *border* menyerupai tombol) atau pindahkan posisinya berdekatan dengan label `EXECUTION LIFECYCLE`.

### 3. Penguatan Bukti Teknis di Dalam Kartu
* **Penambahan *Micro-tags* Metodologi / *Tooling*:**
  * Tambahkan *pill tags* kecil di atas bagian *Deliverable* untuk menunjukkan standar teknis secara spesifik:
    * **Fase 01:** `ERD & Indexing`, `System Architecture`, `Tech Spec`
    * **Fase 02:** `REST/GraphQL API`, `Reactive UI`, `Clean Architecture`
    * **Fase 03:** `Unit & E2E Testing`, `Security Audit`, `Core Web Vitals`
    * **Fase 04:** `CI/CD Pipeline`, `Docker/Cloud`, `Uptime Monitoring`

---

## Bagian 2: Rebranding Halaman "Case Studies" & Teks CTA

Mengingat halaman proyek berisi gabungan antara sistem aplikasi yang telah dibangun dan kumpulan eksplorasi *mockup* UI/UX, istilah **Case Studies** kurang tepat karena menyiratkan artikel riset studi kasus yang panjang.

### Opsi Pengganti Nama Menu & CTA

| Opsi | Label Navbar & Route | Teks CTA di `/process` (EN) | Teks CTA di `/process` (ID) | Karakteristik |
| :--- | :--- | :--- | :--- | :--- |
| **Opsi 1 (Rekomendasi)** | `Works` (`/works`) | `Explore Selected Works →` | `Lihat Karya Pilihan →` | Fleksibel, elegan, cocok untuk gabungan *code* & desain. |
| **Opsi 2** | `Projects` (`/projects`) | `View Project Showcase →` | `Lihat Galeri Proyek →` | Fokus pada hasil eksekusi dan etalase karya. |
| **Opsi 3** | `Showcase` (`/showcase`) | `Browse Project Showcase →` | `Jelajahi Etalase Karya →` | Menonjolkan aspek visual dan demonstrasi fitur. |
| **Opsi 4** | `Archive` (`/archive`) | `Explore Creation Archive →` | `Lihat Arsip Karya →` | Cocok jika jumlah proyek dan *mockup* sangat banyak. |

### Tips Struktur Halaman Proyek (`/works` atau `/projects`)
* **Gunakan Filter Tab Sederhana:** Tambahkan filter di bagian atas halaman agar pengunjung dapat menyaring jenis karya dengan jelas:
  * `[ All ]` — Menampilkan seluruh karya.
  * `[ Web Systems & Apps ]` — Proyek aplikasi fungsional yang dibangun penuh.
  * `[ UI & Mockups ]` — Eksplorasi desain antarmuka dan prototipe visual.

---

## Bagian 3: Ide Interaksi Khusus (Micro-interactions) pada `/process`

Menambahkan interaksi halus pada tema gelap (*dark mode*) akan langsung mendemonstrasikan kemampuan *frontend engineering* sebelum pengunjung membuka halaman proyek.

### 1. Interactive Deliverable Preview (Hover / Click to Inspect)
Buat baris **Deliverable** di bagian bawah kartu menjadi interaktif. Ketika pengguna mengarahkan kursor (*hover*) atau mengklik area *Deliverable*, tampilkan *floating popover* atau *slide-up drawer* di dalam kartu yang memuat artefak visual mini:
* **Kartu 01 (`System Blueprint & Database Schema`):** Menampilkan *preview* visual skema relasi tabel (ERD) sederhana atau potongan deklarasi *schema* database.
* **Kartu 02 (`Clean Codebase & Working Prototype`):** Menampilkan struktur direktori kode yang modular atau simulasi *response* JSON API (`200 OK`) dengan efek ketikan.
* **Kartu 03 (`Test Suite & High Performance Score`):** Menampilkan animasi indikator skor *Lighthouse* (`98/100`) beserta status `All Tests Passed` berwarna hijau.
* **Kartu 04 (`Live Production Platform & Documentation`):** Menampilkan cuplikan *log* *deployment* singkat dan indikator status server dengan titik hijau berdenyut (`Status: Operational • SSL Active`).

### 2. Animated SVG Connector Beam (Garis Alur Bercahaya)
* Tambahkan garis penghubung SVG di belakang atau di celah antar kartu yang menghubungkan urutan `01` → `02` → `03` → `04`.
* Berikan animasi *glowing gradient beam* berwarna ungu yang mengalir mengikuti urutan fase.
* **Interaksi Hover:** Ketika kursor berada di Kartu `03`, jalur dari `01` hingga `03` menyala penuh untuk memberikan umpan balik visual bahwa fase ketiga bergantung pada dua fase sebelumnya.

### 3. Spotlight Hover Effect & Card Dimming
* **Cursor-tracking Border Glow:** Berikan efek kilau cahaya ungu (*radial gradient*) pada *border* kartu yang mengikuti pergerakan posisi kursor pengguna.
* **Focus Dimming:** Saat salah satu kartu di-*hover*, turunkan *opacity* ketiga kartu lainnya menjadi sekitar `60%` agar fokus mata pengguna terkunci pada tahapan yang sedang dibaca.

---

## Checklist Implementasi

- [ ] Sinkronisasi teks Bahasa Indonesia & Bahasa Inggris (i18n) pada seluruh kartu di `/process`.
- [ ] Revisi *copywriting* pada *sub-heading* agar selaras dengan deskripsi pengembangan aplikasi di dalam kartu.
- [ ] Ganti ikon pada Fase 02 (`Code`/`Layers`) dan Fase 04 (`Rocket`/`Activity`).
- [ ] Tingkatkan kontras warna teks pada *badge* pojok kanan atas di setiap kartu.
- [ ] Ubah tampilan *badge* `4-Phase Deterministic Flow` agar tidak menyerupai tombol klik.
- [ ] Tambahkan *micro-tags* metodologi/teknologi di masing-masing kartu.
- [ ] Ubah penamaan menu `Case Studies` beserta teks tombol CTA di bagian bawah halaman.
- [ ] Implementasikan efek *Spotlight Hover*, *SVG Connector Beam*, atau *Deliverable Preview*.
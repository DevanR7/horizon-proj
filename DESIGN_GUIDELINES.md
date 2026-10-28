# Panduan Desain Antarmuka: Anti AI-Slop & Anti Over-Engineering

> **Prinsip Utama:** *"Quiet, Clean, and Informational."*  
> Desain yang baik menyajikan data secara jujur, efisien, dan elegan—bukan membanjiri pengguna dengan animasi radar, badge dekoratif berlapis, istilah teknologi bombastis (*techno-babble*), atau ornamen visual yang tidak fungsional.

---

## 1. Manifesto: Mengapa Menghindari "AI Slop"?

Model AI sering kali memiliki bias menghasilkan komponen antarmuka yang terlalu ramai (*over-designed / AI slop*) dengan asumsi bahwa "semakin banyak ornamen, semakin canggih". Di aplikasi dunia nyata, hal ini justru merusak fokus pengguna:
- **Kelelahan Visual (*Visual Fatigue*):** Mata pengguna terdistraksi oleh puluhan elemen yang berkedip dan berwarna-warni.
- **Hierarki Informasi Rusak:** Ketika status non-kritis dipasangi animasi radar (`animate-ping`), notifikasi yang benar-benar darurat kehilangan urgensinya.
- **Kredibilitas Turun:** Penggunaan istilah sci-fi/cyberpunk pada panel admin standar membuat sistem tampak seperti *mockup* amatir daripada produk profesional.

---

## 2. Katalog Anti-Pola (DILARANG Digunakan)

Berikut adalah daftar pola *over-engineered* yang **dilarang keras** ditambahkan ke antarmuka aplikasi:

### ❌ Anti-Pola 1: Obsesi Beacon & Radar (`animate-ping` / `animate-pulse` pada Data Statis)
* **Deskripsi:** Memberikan efek denyut/radar berkedip pada status yang sebenarnya diam (misal: "Published", "CV Utama", "Tautan Sosial Aktif", "GitHub Terhubung", atau "Postgres Live").
* **Aturan:** 
  - `animate-ping` **DILARANG** digunakan kecuali untuk proses yang sedang live-recording atau kondisi kegagalan kritis yang butuh intervensi instan.
  - Untuk status normal (aktif, selesai, draft), gunakan **titik solid statis** (`w-1.5 h-1.5 rounded-full bg-emerald-500`) atau badge pill warna tenang.
  - `animate-spin` hanya boleh digunakan saat tombol/komponen sedang memproses aksi pengguna (*loading state*).

### ❌ Anti-Pola 2: Proliferasi Badge (Semua Hal Dijadikan Badge)
* **Deskripsi:** Membungkus hampir semua teks ke dalam `<Badge>` atau memberi badge ekstra pada kartu yang sudah memiliki judul jelas.
* **Contoh Kasus yang Dilarang:**
  - Kartu KPI berjudul *"Total Proyek"* diberi badge lagi di pojok kanan atas bertuliskan *"KATALOG"*.
  - Kartu *"Proyek Unggulan"* diberi badge *"SHOWCASE"*.
  - Di samping nama admin diberi ikon centang biru/hijau verifikasi palsu.
  - Di sudut foto profil/avatar ditempel badge bertuliskan *"ACTIVE"*.
  - Kolom email admin diberi badge *"ADMIN"* dan badge *"JWT + Bcrypt"*.
* **Aturan:**
  - Badge hanya boleh digunakan untuk **status entitas yang memiliki siklus hidup dinamis** (contoh: `Publikasi` vs `Draft`, `Selesai` vs `Sedang Berjalan`).
  - Jangan gunakan badge sebagai dekorasi pengganti teks biasa.

### ❌ Anti-Pola 3: Techno-Babble & Penamaan Bombastis
* **Deskripsi:** Memberi nama dramatis atau istilah futuristik pada fungsionalitas CRUD standar.
* **Tabel Substitusi Istilah:**
  | Dilarang (AI Slop) | Gunakan Istilah Bersih & Fungsional |
  | :--- | :--- |
  | *Executive Control Matrix* | Ringkasan Dashboard / Overview |
  | *Security Enclave* | Kredensial & Keamanan Akun |
  | *Visitor Telemetry & Neural Stream* | Analitik Pengunjung |
  | *Real-time Telemetry Lanyard* | Discord User ID |
  | *Neural + EYD Lexicon Engine* | Penerjemah Otomatis (EN / ID) |
  | *SYNCED → / CONNECTED TICKER* | Detail → / Kelola → |

### ❌ Anti-Pola 4: Polusi Ambient Glow & Blur Orbs
* **Deskripsi:** Menempatkan lingkaran gradien blur besar (`w-80 h-80 rounded-full blur-3xl bg-rose-500/20`) di belakang kartu, header, atau tabel.
* **Aturan:**
  - Hindari penggunaan *blur orbs* di panel kontrol dan modul bisnis.
  - Kontras dan pemisahan bidang harus dicapai dengan **garis batas (*border*) yang halus** (`border border-zinc-200 dark:border-zinc-800`), kontras warna latar (`bg-zinc-50 dark:bg-zinc-900`), dan bayangan mikro tipis (`shadow-xs` / `shadow-sm`).

### ❌ Anti-Pola 5: Card-in-Card Inception (Nesting Berlapis)
* **Deskripsi:** Memasukkan kartu ke dalam kartu yang ada di dalam kartu lain, masing-masing dengan padding tebal, border, dan bayangan sendiri.
* **Aturan:**
  - Maksimal 2 level hierarki visual dalam satu penampang layar:
    1. Kontainer Utama / Seksi Halaman.
    2. Kartu Konten (*Content Card*).
  - Jika ada detail di dalam kartu, gunakan pembatas garis tipis (`divide-y` atau `border-t`) atau tabel/daftar, bukan kartu baru di dalam kartu.

### ❌ Anti-Pola 6: Telemetri & Visualisasi Palsu
* **Deskripsi:** Merender visualisasi data pura-pura yang tidak bersumber dari data riil, seperti:
  - Kotak heatmap aktivitas kontribusi GitHub yang di-generate acak dengan `Math.random()`.
  - Grafik statis tanpa sumbu data atau label angka yang bermakna.

---

## 3. Pola Desain yang Dianjurkan (Prescriptions)

### A. Tipografi Tegas & Hierarki Informasi
Gunakan variasi ukuran teks dan bobot font untuk membedakan data, bukan warna warni badge:
```tsx
// ✅ BENAR: Bersih, menggunakan kontras teks
<div className="flex flex-col gap-0.5">
  <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
    Total Proyek
  </span>
  <span className="text-2xl sm:text-3xl font-bold font-geist text-zinc-900 dark:text-white">
    {totalCount}
  </span>
  <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
    {featuredCount} terpilih sebagai unggulan
  </span>
</div>
```

### B. Indikator Status yang Tenang (*Quiet Status Indicator*)
Jika membutuhkan indikator status, gunakan titik warna solid sederhana:
```tsx
// ✅ BENAR: Titik warna solid tanpa animasi berkedip
<span className="inline-flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300">
  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
  <span>Aktif di Portofolio</span>
</span>

// ❌ SALAH: Animasi ping yang mengganggu
<span className="relative flex h-2 w-2">
  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
</span>
```

### C. Kartu Statistik / KPI Bersih
Struktur standar untuk kartu metrik ringkasan:
1. **Atas:** Label judul metrik (abu-abu, ringkas) + Ikon entitas di dalam kotak bersudut lembut.
2. **Tengah:** Angka metrik utama (besar, tebal, font numerik `font-geist`).
3. **Bawah:** Subteks penjelasan ringkas 1 baris.
4. **Tanpa:** Badge dekoratif ganda di sudut kanan atas dan tanpa lingkaran blur di belakang kartu.

### D. Palet Warna Fungsional
Pewarnaan memiliki arti semantik yang konsisten:
- **Emerald (Hijau):** Status berhasil, dipublikasikan, atau aktif normal.
- **Amber (Oranye/Kuning):** Status draf, dalam peninjauan, atau butuh perhatian minor.
- **Rose (Merah):** Status kesalahan, pesan belum dibaca, atau aksi destruktif.
- **Zinc (Abu-abu netral):** Kategori, tag metadata, tanggal, atau nilai sekunder.
- **Burgundy (Warna Tema Brand):** Elemen identitas utama, navigasi aktif, dan tombol aksi primer (*CTA*).

---

## 4. Checklist Review Sebelum Menambahkan Kode Baru

Sebelum menambahkan komponen atau gaya baru, tanyakan 4 hal ini:

1. **Apakah elemen visual ini membawa informasi fungsional yang dibutuhkan pengguna?**  
   *(Jika hanya untuk mempercantik layar tanpa arti data riil -> HAPUS).*
2. **Apakah status ini benar-benar berubah per detik atau kritis secara operasional?**  
   *(Jika statis -> Hapus `animate-ping` / `animate-pulse`, gunakan titik solid).*
3. **Apakah teks ini sudah jelas tanpa dibungkus komponen `<Badge>`?**  
   *(Jika sudah jelas dari judul atau konteks kolom tabel -> Gunakan teks biasa).*
4. **Apakah nama komponen dan teks antarmuka mudah dipahami oleh orang awam?**  
   *(Jika terdengar seperti fiksi ilmiah atau istilah militer/kriptografi -> Sederhanakan).*

# Product Requirements Document (PRD)
**Project Name:** Personal Portfolio & Admin Dashboard
**Document Version:** 1.0
**Target Platform:** Web (Desktop & Mobile Responsive)
**Tech Stack:** Next.js 14+ (App Router), React, Tailwind CSS, Prisma, Supabase, NextAuth.js

---

## 1. Executive Summary
Proyek ini bertujuan membangun sebuah situs portofolio personal yang interaktif, profesional, dan elegan. Situs ini akan berfungsi sebagai *showcase* untuk proyek-proyek *full-stack* (terutama Laravel, Vue, dan Inertia) yang telah berjalan, serta merangkum rekam jejak pengalaman (CV). 

Tantangan teknis utama adalah menyediakan sistem *hosting* mandiri di Next.js sambil menyematkan *live demo* proyek Laravel yang di-*hosting* terpisah. Sistem ini juga mencakup modul Admin Panel terproteksi (CMS) untuk operasi CRUD, mengeliminasi kebutuhan pembaruan konten secara manual melalui kode.

## 2. Goals & Objectives
- **Profesionalitas:** Menampilkan CV dan karya dalam desain premium bertema "Redoxblood" & Silver dengan dukungan penuh *Dark/Light mode*.
- **Integrasi Demo:** Memfasilitasi pengunjung untuk mencoba *live demo* proyek (seperti ERP UD. Trois Dinamika atau web TangwinCut) dengan mulus melalui tautan eksternal.
- **Kemudahan Manajemen:** Membangun *Admin Dashboard* yang intuitif untuk menambah, mengedit, dan menghapus proyek atau pengalaman kerja tanpa menyentuh *source code*.

---

## 3. Tech Stack & Architecture
- **Frontend / Framework:** Next.js 14 (App Router) + React + TypeScript.
- **Styling:** Tailwind CSS + Framer Motion (untuk animasi transisi elegan).
- **Theming:** `next-themes` (pengelolaan *Dark/Light mode* tanpa *flicker*).
- **Database:** Supabase (PostgreSQL).
- **ORM:** Prisma ORM.
- **Storage:** Supabase Storage (penyimpanan foto profil, *screenshot* proyek, *file* CV PDF).
- **Authentication:** NextAuth.js (mengamankan rute `/admin`).
- **Deployment:** Vercel (untuk web Next.js).

---

## 4. UI/UX & Design System
**Aesthetic:** Modern, premium, *bold*.
**Color Palette:**
- **Base:** Hitam (True Black) & Putih murni.
- **Secondary/Neutral:** Silver/Zinc (`#A1A1AA`) untuk *border* dan teks sekunder.
- **Primary Accent:** "Redoxblood" (Maroon gelap, misal: `#4A0404` atau `#800020`).
**Gradients:** Hitam ke Silver atau Hitam ke Redoxblood untuk elemen *Hero* atau tombol *Call-to-Action*.
**Tema:** Seluruh sisi (Publik & Admin) wajib mendukung pergantian *Dark/Light mode*.

---

## 5. Feature Requirements

### 5.1. Public Website (Visitor View)
| Feature | Description |
| :--- | :--- |
| **Navbar & Theme Toggle** | Navigasi (Home, About, Projects) dan tombol pengganti tema (Dark/Light). |
| **Hero Section** | Ringkasan *bio* dengan teks dinamis/animasi, tombol *gradient* (Redoxblood) mengarah ke *Projects*. |
| **About / Timeline CV** | Tampilan *timeline* terstruktur untuk riwayat Pendidikan, Pengalaman Kerja, dan Organisasi. |
| **Project Showcase Grid** | Tampilan proyek dalam bentuk kartu (kisi-kisi) dilengkapi *tag tech stack*. |
| **Project Detail Modal** | Saat kartu proyek diklik, *modal* terbuka menampilkan detail, galeri gambar, dan tombol utama "Live Demo" (tautan eksternal). |

### 5.2. Admin Dashboard (CMS View)
| Feature | Description |
| :--- | :--- |
| **Secure Authentication** | Halaman *login* (menggunakan kredensial statis atau terdaftar di DB) via NextAuth. |
| **Dashboard Layout** | *Sidebar* statis dengan status aktivitas ringkas. |
| **Profile Management** | Form CRUD untuk memperbarui Bio, Deskripsi *Hero*, dan *upload* foto. |
| **Experience CRUD** | Tabel dan *form* untuk menambah/mengedit/menghapus riwayat Pendidikan, Organisasi, dan Pekerjaan. |
| **Project CRUD** | Tabel dan *form* manajemen Proyek. Form mencakup input judul, deskripsi, tautan Demo, *tag tech stack*, dan zona unggah gambar terintegrasi Supabase Storage. |

---

## 6. Database Schema (Prisma Draft)
Desain awal entitas data yang akan diterjemahkan oleh Prisma ke Supabase.

- **User / Admin:** ID, Email, Password Hash.
- **Profile:** ID, Nama, Gelar/Posisi, Ringkasan, URL Foto Profil.
- **Experience:** ID, Tipe (Kerja/Org/Pendidikan), Judul/Posisi, Nama Institusi, Tanggal Mulai, Tanggal Selesai, Deskripsi.
- **Project:** ID, Judul, Deskripsi Singkat, Deskripsi Lengkap, URL Live Demo, URL Repository (Opsional).
- **ProjectImages:** ID, ID Proyek, URL Gambar (dari Supabase Storage), IsPrimary.
- **TechStack:** ID, Nama (Misal: Laravel, Vue), ID Proyek.

---

## 7. Open Questions / Out of Scope
1.  **Hosting Proyek Laravel:** Proyek-proyek pameran (seperti ERP atau *Booking System*) di-*hosting* pada penyedia terpisah (misal: VPS Niagahoster/DigitalOcean) dan diluar cakupan rilis Next.js ini.
2.  **Traffic Analytics:** Penggunaan Google Analytics atau Vercel Analytics belum didefinisikan secara kaku, bisa ditambahkan pada fase selanjutnya.
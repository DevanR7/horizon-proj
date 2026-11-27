---
target: "semua halaman publik (/about hingga /contact)"
total_score: 27
max_score: 40
na_heuristics: ""
p0_count: 1
p1_count: 4
date: "2026-11-24"
---

# Design Critique: Horizon Public Portfolio (All Public Pages)

Method: dual-agent (A: d067c115-6654-4096-86a8-49817e9a4280 · B: ce716af5-f886-4317-aa73-5cf4c61db8c9)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|---|:---:|---|
| 1 | Visibility of System Status | 3/4 | Sinkronisasi URL search params sangat baik, namun WebGL shader memicu flicker background tanpa visual skeleton. |
| 2 | Match System / Real World | 3/4 | Paritas dwi-bahasa (ID/EN) solid, namun copy technical jargon ("Serpentine Snake Conduit", "Telemetry") berpotensi memperlambat recruiter. |
| 3 | User Control and Freedom | 3/4 | Modal Esc/backdrop bersih, namun Floating Contact Button yang dapat di-drag sering menghalangi bacaan tanpa reset instan. |
| 4 | Consistency and Standards | 2/4 | **Krisis Konsistensi:** DESIGN.md mendefinisikan "Atelier Editorial", namun implementasi mengadopsi "Cyberpunk Neo-Grotesque". |
| 5 | Error Prevention | 3/4 | Validasi form contact kuat, pencegahan zero-search dengan instant reset filter. |
| 6 | Recognition Rather Than Recall | 3/4 | Filter count & ⌘K Command Palette baik; pembagian 7 tab navigasi memaksa user mengingat letak pencapaian. |
| 7 | Flexibility and Efficiency | 3/4 | Shortcut ⌘K, deep-link parameter URL, dan Quick Peek modal mempercepat navigasi power user. |
| 8 | Aesthetic and Minimalist Design | 1/4 | **Defisit Kritis (Sensory Overload):** Tiga efek bergerak sekaligus (WebGL shader, rotating title, infinite marquee ticker, 3D card tilt). |
| 9 | Error Recovery | 3/4 | Feedback form inline jelas; zero-state search menyajikan tombol reset yang ramah. |
| 10 | Help and Documentation | 3/4 | FAQ accordion di /contact, tooltip micro-copy di toolbar teknis. |
| **Total** | | **27/40** | **Acceptable (Butuh Perbaikan Terarah)** |

## Priority Issues
- [P0] Identitas Desain Terbelah (Atelier Editorial vs Cyberpunk Neo-Grotesque) -> /impeccable document & /impeccable typeset
- [P1] Fragmentasi Arsitektur Informasi (7 Tab Navigasi Terlalu Padat) -> /impeccable distill
- [P1] Pelanggaran Aksesibilitas: Nested Interactive Elements di CertificateCard -> /impeccable audit
- [P2] Polusi Sensorik & Beban Kognitif Tinggi (Shader & Ticker Overload) -> /impeccable quieter
- [P2] Ergonomi Mobile & Target Sentuh < 44px -> /impeccable adapt

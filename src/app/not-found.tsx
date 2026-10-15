import Link from "next/link";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { Home, Compass } from "lucide-react";

export const metadata = {
  title: "404 - Page Not Found | Horizon",
  description: "The requested route does not exist or has been relocated.",
};

export default function NotFound() {
  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32 flex flex-col items-center justify-center text-center font-sans relative">
        {/* Subtle Ambient Radial Highlight */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[#C29B72]/[0.08] dark:bg-[#C29B72]/[0.12] blur-[130px] pointer-events-none rounded-full" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C29B72]/10 border border-[#C29B72]/20 text-[#8f663c] dark:text-[#e9bf93] font-mono text-xs uppercase tracking-widest mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C29B72] animate-pulse" />
          <span>404 // Coordinate Out of Bounds</span>
        </div>

        <h1 className="font-geist text-4xl sm:text-6xl font-black tracking-tight text-[#1e1b19] dark:text-[#F5F2EB] mb-4 leading-tight">
          Halaman Tidak Ditemukan
        </h1>

        <p className="max-w-lg text-sm sm:text-base text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed mb-10">
          Rute atau koordinat yang Anda tuju tidak tersedia di sistem ini. Kemungkinan halaman telah dipindahkan ke struktur rute arsitektur yang baru.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C29B72] hover:bg-[#d4ad84] text-[#141211] font-semibold text-xs transition-all shadow-sm shadow-[#C29B72]/25 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-100 dark:bg-[#1C1917] hover:bg-stone-200 dark:hover:bg-[#2E2A27] text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-[#2E2A27] font-semibold text-xs transition-all cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Jelajahi Karya</span>
          </Link>
        </div>
      </div>
    </PortfolioShell>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useLanguage } from "@/context/LanguageContext";
import { AdminLoginSwoopSidebar } from "./AdminLoginSwoopSidebar";

const Grainient = dynamic(
  () => import("@/components/ui/Grainient").then((m) => m.Grainient),
  { ssr: false }
);

/**
 * ==============================================================================
 * TOGGLE CADANGAN (SPARE / STANDBY):
 * Ubah menjadi `true` jika di masa depan ingin mengaktifkan Curved Swoop Sidebar.
 * Default: `false` (Non-aktif / Mode Tampilan Basic Bersih).
 * ==============================================================================
 */
const ENABLE_SWOOP_SIDEBAR = false;

export function AdminLoginWelcoming() {
  const { theme } = useTheme();
  const { language } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setCurrentTime(new Date());

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const isLight = mounted && theme === "light";
  const isId = language === "id";

  // Clean, harmonious palette
  const darkColors = ["#09080f", "#180e2b", "#3b0764", "#581c87", "#7c3aed", "#a855f7"];
  const lightColors = ["#faf5ff", "#f3e8ff", "#e9d5ff", "#d8b4fe", "#c084fc", "#a855f7"];

  // Format Jam, Menit, Detik & Tanggal (Gaya Minimalis iPhone)
  const hours = currentTime ? currentTime.getHours().toString().padStart(2, "0") : "12";
  const minutes = currentTime ? currentTime.getMinutes().toString().padStart(2, "0") : "00";
  const seconds = currentTime ? currentTime.getSeconds().toString().padStart(2, "0") : "00";

  const timeZoneString = currentTime
    ? new Intl.DateTimeFormat(isId ? "id-ID" : "en-US", { timeZoneName: "short" })
        .formatToParts(currentTime)
        .find((p) => p.type === "timeZoneName")?.value || ""
    : "";

  const dateString = currentTime
    ? currentTime.toLocaleDateString(isId ? "id-ID" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : isId
    ? "Memuat tanggal..."
    : "Loading date...";

  return (
    <div className="relative w-full h-full min-h-[380px] lg:min-h-[500px] flex overflow-hidden">
      {/* 1. Grainient WebGL Background Layer with Seamless Feathered Fade */}
      <div
        className="absolute inset-0 z-0 pointer-events-auto overflow-hidden [mask-image:linear-gradient(to_bottom,black_0%,black_45%,rgba(0,0,0,0.6)_70%,transparent_95%)] lg:[mask-image:linear-gradient(to_right,black_0%,black_25%,rgba(0,0,0,0.75)_48%,rgba(0,0,0,0.35)_72%,rgba(0,0,0,0.08)_88%,transparent_96%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_45%,rgba(0,0,0,0.6)_70%,transparent_95%)] lg:[-webkit-mask-image:linear-gradient(to_right,black_0%,black_25%,rgba(0,0,0,0.75)_48%,rgba(0,0,0,0.35)_72%,rgba(0,0,0,0.08)_88%,transparent_96%)]"
      >
        <Grainient
          colors={isLight ? lightColors : darkColors}
          speed={0.4}
          flow={0.7}
          scale={1.15}
          softness={0.8}
          silk={0.35}
          grainAmount={0.05}
          grainSize={1.1}
          grainAnimated={true}
          contrast={isLight ? 1.05 : 1.1}
          saturation={isLight ? 0.95 : 1.05}
          interactive={true}
          stir={0.9}
          clickSwirl={true}
          intro={true}
          lightMode={isLight}
          className="w-full h-full"
        />

        {/* Subtle frosted glass scrim over Grainient for maximum text legibility */}
        <div
          className="pointer-events-none absolute inset-0 z-[1] bg-white/10 dark:bg-black/15 backdrop-blur-[1px]"
          aria-hidden="true"
        />
      </div>

      {/* 3. Protruding Swoop Edge Sidebar (Tersedia sebagai cadangan / siap pakai) */}
      {ENABLE_SWOOP_SIDEBAR && <AdminLoginSwoopSidebar />}

      {/* 4. Content: Clean, minimal, and non-intrusive */}
      <div
        className={`relative z-10 flex flex-col justify-between h-full w-full p-8 sm:p-10 lg:p-12 ${
          ENABLE_SWOOP_SIDEBAR ? "pl-20 sm:pl-24" : ""
        }`}
      >
        {/* Top: Wordmark Horizon & iPhone Lockscreen Style Clock */}
        <div className="flex flex-col items-start select-none">
          {/* Wordmark Horizon */}
          <span className="text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-zinc-600 dark:text-zinc-400 font-geist">
            Horizon
          </span>

          {/* Jam iPhone: Bersih, Sederhana, Tanpa Badge / Wrapper Box */}
          <div className="flex flex-col items-start mt-5 sm:mt-6">
            {/* Hari & Tanggal (iOS Lockscreen Format) */}
            <span className="text-xs sm:text-sm font-medium tracking-wide text-zinc-600 dark:text-zinc-300/90 font-sans">
              {dateString}
            </span>

            {/* Jam Digital Minimalis Tebal + Detik Kecil & Zona Waktu */}
            <div className="flex items-end mt-1.5 select-none">
              {/* Digit Jam & Menit Besar */}
              <div className="text-6xl sm:text-7xl font-bold tracking-tighter text-zinc-900 dark:text-white font-geist leading-none tabular-nums">
                <span>{hours}</span>
                <span className="text-zinc-900/40 dark:text-white/50 font-light mx-0.5">:</span>
                <span>{minutes}</span>
              </div>

              {/* Detik Kecil & Zona Waktu (Clean, Unboxed) */}
              <div className="flex flex-col items-start ml-2 sm:ml-2.5 pb-1 select-none">
                {/* Detik: Angka kecil */}
                <span className="text-lg sm:text-xl font-bold text-violet-600 dark:text-violet-400 font-geist tabular-nums leading-none">
                  {seconds}
                </span>

                {/* Zona Waktu (WIB / GMT+7) */}
                {timeZoneString && (
                  <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400 font-geist mt-1 leading-none">
                    {timeZoneString}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom: Clean Welcoming Statement */}
        <div className="max-w-sm mt-auto pt-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white font-geist leading-tight">
            {isId ? "Selamat Datang" : "Welcome Back"}
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 font-sans leading-relaxed">
            {isId
              ? "Kelola portofolio dan publikasi karya Anda dalam satu tempat."
              : "Manage your portfolio and creative works in one place."}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminLoginWelcoming;

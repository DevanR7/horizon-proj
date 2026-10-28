"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useLanguage } from "@/context/LanguageContext";
import { Grainient } from "@/components/ui/Grainient";

export function AdminLoginWelcoming() {
  const { theme } = useTheme();
  const { language } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted && theme === "light";
  const isId = language === "id";

  // Clean, harmonious palette
  const darkColors = ["#09080f", "#180e2b", "#3b0764", "#581c87", "#7c3aed", "#a855f7"];
  const lightColors = ["#faf5ff", "#f3e8ff", "#e9d5ff", "#d8b4fe", "#c084fc", "#a855f7"];

  return (
    <div className="relative w-full h-full min-h-[360px] lg:min-h-[500px] flex flex-col justify-between p-8 sm:p-10 lg:p-12 overflow-hidden">
      {/* Grainient WebGL Background Layer */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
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
      </div>

      {/* Seamless transition mask overlay (blends softly into the right column card background) */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] hidden lg:block bg-gradient-to-r from-transparent via-transparent to-white/70 dark:to-[#121316]/75"
        aria-hidden="true"
      />

      {/* Subtle bottom fade for mobile so content reads legibly on smaller viewports */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] lg:hidden bg-gradient-to-b from-transparent via-transparent to-white/70 dark:to-[#121316]/75"
        aria-hidden="true"
      />

      {/* Subtle frosted glass scrim over Grainient for maximum text legibility */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] bg-white/10 dark:bg-black/20 backdrop-blur-[1px]"
        aria-hidden="true"
      />

      {/* Content: Clean, minimal, and non-intrusive */}
      <div className="relative z-10 flex flex-col justify-between h-full">
        {/* Top: Simple Wordmark */}
        <div>
          <span className="text-sm font-semibold tracking-wider uppercase text-zinc-800 dark:text-zinc-200 font-geist">
            Horizon
          </span>
        </div>

        {/* Bottom: Clean Welcoming Statement */}
        <div className="max-w-sm mt-auto pt-16">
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

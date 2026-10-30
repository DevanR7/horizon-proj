"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "@/components/theme/ThemeProvider";

const DarkVeil = dynamic(
  () => import("@/components/ui/DarkVeil").then((m) => m.DarkVeil),
  { ssr: false }
);

export function AdminLoginBackground() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // During SSR or before hydration, default to dark to match initial document class
  const isLight = mounted && theme === "light";

  return (
    <div className="fixed inset-0 w-screen h-screen z-0 pointer-events-none overflow-hidden transition-colors duration-500">
      {/* Base Canvas Color: adapts between clean soft lavender-white and deep twilight midnight */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isLight ? "bg-[#f4f1f8]" : "bg-[#09080f]"
        }`}
      />

      {/* Bottom-right ambient radial glow to complement DarkVeil silk ribbons */}
      <div
        className={`pointer-events-none absolute -bottom-36 -right-36 w-[600px] h-[600px] rounded-full blur-[130px] transition-all duration-700 ${
          isLight
            ? "bg-gradient-to-tl from-violet-300/35 via-purple-200/25 to-transparent"
            : "bg-gradient-to-tl from-violet-600/35 via-purple-900/25 to-transparent"
        }`}
      />

      {/* Dark Veil Interactive Shader with live theme reactivity */}
      <DarkVeil
        color={isLight ? "#581c87" : "#8b5cf6"}
        speed={0.45}
        warp={0.2}
        flow={1.0}
        brightness={isLight ? 1.8 : 1.2}
        glow={isLight ? 0.6 : 0.5}
        sheen={isLight ? 0.4 : 0.3}
        grain={0.02}
        quality={0.65}
        mouseInteraction={true}
        mouseStrength={0.85}
        lightMode={isLight}
        className="w-full h-full"
      />
    </div>
  );
}

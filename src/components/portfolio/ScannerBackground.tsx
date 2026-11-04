"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { ScannerProps } from "@/components/ui/Scanner";
import { useTheme } from "@/components/theme/ThemeProvider";

// Resilient dynamic loader with automatic retry and graceful fallback for Turbopack/Next.js chunk updates
const loadScanner = async (attempts = 2): Promise<{ default: React.ComponentType<ScannerProps> }> => {
  try {
    const mod = await import("@/components/ui/Scanner");
    return { default: mod.Scanner };
  } catch (err) {
    if (attempts > 1) {
      await new Promise((res) => setTimeout(res, 350));
      return loadScanner(attempts - 1);
    }
    console.warn("[ScannerBackground] Dynamic chunk failed to load, falling back gracefully:", err);
    return { default: () => null };
  }
};

const Scanner = dynamic(loadScanner, {
  ssr: false,
  loading: () => null,
});

class SafeVisualBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("[ScannerBackground] Visual effect error caught gracefully:", error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface ScannerBackgroundProps extends Partial<ScannerProps> {
  className?: string;
  themeScheme?: "atelier" | "monochrome";
}

export function ScannerBackground({
  className = "",
  themeScheme = "monochrome",
  color1,
  color2,
  color3,
  speed = 0.35,
  sweepSpeed = 0.22,
  sweepWidth = 0.9,
  trail = 0.45,
  reverse = false,
  scale = 1.1,
  frequency = 2.0,
  ripple = 0.24,
  bandDensity = 22,
  lineWidth = 0.16,
  glow = 0.55,
  scanDirection = "diagonal",
  colorSpread = 0.75,
  brightness = 1.0,
  vignette = 0.35,
  scanline = false,
  scanlineIntensity = 0.0,
  grain = false,
  grainIntensity = 0.0,
  opacity,
  mouseInteraction = true,
  mouseRadius = 0.3,
  mouseStrength = 0.6,
  mouseMode = "repel",
  clickEffect = "ping",
  intro = true,
  ...rest
}: ScannerBackgroundProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const isMono = themeScheme === "monochrome";

  // Palette tuned to new-color-pallete.md (Monochrome Editorial: Slate, Charcoal, Sky 600/400)
  // or Atelier (Warm bronze, gold, champagne)
  const activeColor1 = color1 ?? (
    isMono
      ? (isLight ? "#CBD5E1" : "#1E293B")
      : (isLight ? "#A87A4F" : "#8F643B")
  );
  const activeColor2 = color2 ?? (
    isMono
      ? (isLight ? "#0284C7" : "#0284C7")
      : (isLight ? "#0284c7" : "#38bdf8")
  );
  const activeColor3 = color3 ?? (
    isMono
      ? (isLight ? "#0F172A" : "#38BDF8")
      : (isLight ? "#5A3E20" : "#FFF2DE")
  );
  const activeOpacity = opacity ?? (
    isMono
      ? (isLight ? 0.38 : 0.55)
      : (isLight ? 0.35 : 0.55)
  );

  return (
    <div
      style={{
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0.3) 75%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0.3) 75%, rgba(0,0,0,0) 100%)",
      }}
      className={`absolute top-0 inset-x-0 h-[800px] sm:h-[900px] lg:h-[1000px] pointer-events-none z-0 overflow-hidden ${className}`}
    >
      <SafeVisualBoundary>
        <Scanner
          className="absolute inset-0 w-full h-full pointer-events-none"
          color1={activeColor1}
          color2={activeColor2}
          color3={activeColor3}
          speed={speed}
          sweepSpeed={sweepSpeed}
          sweepWidth={sweepWidth}
          trail={trail}
          reverse={reverse}
          scale={scale}
          frequency={frequency}
          ripple={ripple}
          bandDensity={bandDensity}
          lineWidth={lineWidth}
          glow={glow}
          scanDirection={scanDirection}
          colorSpread={colorSpread}
          brightness={brightness}
          vignette={vignette}
          scanline={scanline}
          scanlineIntensity={scanlineIntensity}
          grain={grain}
          grainIntensity={grainIntensity}
          opacity={activeOpacity}
          mouseInteraction={mouseInteraction}
          mouseRadius={mouseRadius}
          mouseStrength={mouseStrength}
          mouseMode={mouseMode}
          clickEffect={clickEffect}
          intro={intro}
          lightMode={isLight}
          {...rest}
        />
      </SafeVisualBoundary>

      {/* Atmospheric Soft Ambient Radial Glows (Monochrome Editorial: Sky/Slate or Atelier) */}
      <div
        className={`absolute top-[18%] left-1/4 w-[450px] h-[320px] blur-[150px] rounded-full pointer-events-none ${
          isMono
            ? "bg-sky-500/[0.02] dark:bg-sky-500/[0.04]"
            : "bg-sky-500/[0.02] dark:bg-sky-500/[0.03]"
        }`}
      />
      <div
        className={`absolute top-[28%] right-1/4 w-[380px] h-[280px] blur-[140px] rounded-full pointer-events-none ${
          isMono
            ? "bg-blue-600/[0.02] dark:bg-sky-400/[0.03]"
            : "bg-slate-700/[0.02] dark:bg-slate-700/[0.03]"
        }`}
      />
    </div>
  );
}

export default ScannerBackground;

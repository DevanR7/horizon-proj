"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { GradientWavesProps } from "@/components/ui/GradientWaves";
import { useTheme } from "@/components/theme/ThemeProvider";

// Resilient dynamic loader with automatic retry and graceful fallback for Turbopack/Next.js chunk updates
const loadGradientWaves = async (attempts = 2): Promise<{ default: React.ComponentType<GradientWavesProps> }> => {
  try {
    const mod = await import("@/components/ui/GradientWaves");
    return { default: mod.GradientWaves };
  } catch (err) {
    if (attempts > 1) {
      await new Promise((res) => setTimeout(res, 350));
      return loadGradientWaves(attempts - 1);
    }
    console.warn("[GradientWavesBackground] Dynamic chunk failed to load, falling back gracefully:", err);
    return { default: () => null };
  }
};

const GradientWaves = dynamic(loadGradientWaves, {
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
    console.warn("[GradientWavesBackground] Visual effect error caught gracefully:", error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface GradientWavesBackgroundProps extends Partial<GradientWavesProps> {
  className?: string;
}

export function GradientWavesBackground({
  className = "",
  horizonColor,
  waveColor,
  crestColor,
  speed = 0.32,
  amplitude = 3.2,
  waveScale = 0.65,
  waveRatio = 0.9,
  swell = 38,
  turbulence = 22,
  tilt = 1.12,
  zoom = 1.05,
  height = 5.2,
  fogDepth = 24,
  detail = "high",
  brightness = 1.2,
  opacity,
  mouseInteraction = true,
  parallaxStrength = 0.5,
  grain = true,
  grainIntensity = 0.04,
  ...rest
}: GradientWavesBackgroundProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  // Palette tuned for Atelier Editorial design system (Project Horizon)
  const activeHorizonColor = horizonColor ?? (isLight ? "#f8f9ff" : "#0b0f17");
  const activeWaveColor = waveColor ?? (isLight ? "#0284c7" : "#38bdf8");
  const activeCrestColor = crestColor ?? (isLight ? "#ffffff" : "#f5d5b3");
  const activeOpacity = opacity ?? (isLight ? 0.65 : 0.94);

  return (
    <div
      style={{
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 62%, rgba(0,0,0,0.85) 82%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 62%, rgba(0,0,0,0.85) 82%, rgba(0,0,0,0) 100%)",
      }}
      className={`absolute top-0 inset-x-0 h-[880px] sm:h-[960px] lg:h-[1020px] pointer-events-none z-0 overflow-hidden ${className}`}
    >
      <SafeVisualBoundary>
        <GradientWaves
          className="absolute inset-0 w-full h-full pointer-events-none"
          horizonColor={activeHorizonColor}
          waveColor={activeWaveColor}
          crestColor={activeCrestColor}
          speed={reducedMotion ? 0 : speed}
          amplitude={amplitude}
          waveScale={waveScale}
          waveRatio={waveRatio}
          swell={swell}
          turbulence={reducedMotion ? 0 : turbulence}
          tilt={tilt}
          zoom={zoom}
          height={height}
          fogDepth={fogDepth}
          detail={detail}
          brightness={brightness}
          opacity={activeOpacity}
          mouseInteraction={reducedMotion ? false : mouseInteraction}
          parallaxStrength={parallaxStrength}
          grain={grain}
          grainIntensity={grainIntensity}
          {...rest}
        />
      </SafeVisualBoundary>

      {/* Atmospheric Soft Ambient Radial Glows (Atelier Warm Bronze & Terracotta) */}
      <div className="absolute top-[22%] left-1/4 w-[620px] h-[460px] bg-sky-500/[0.10] dark:bg-sky-500/[0.14] blur-[160px] rounded-full pointer-events-none" />
      <div className="absolute top-[34%] right-1/4 w-[500px] h-[390px] bg-slate-700/[0.08] dark:bg-slate-700/[0.12] blur-[150px] rounded-full pointer-events-none" />

      {/* Subtle Vignette for deep espresso atmosphere in dark mode */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#0b0f17]/15 to-[#0b0f17]/75 pointer-events-none dark:block hidden" />
    </div>
  );
}

export default GradientWavesBackground;

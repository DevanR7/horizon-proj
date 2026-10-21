"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { LightfallProps } from "@/components/ui/Lightfall";
import { useTheme } from "@/components/theme/ThemeProvider";

// Resilient dynamic loader with automatic retry and graceful fallback for Turbopack/Next.js chunk updates
const loadLightfall = async (attempts = 2): Promise<{ default: React.ComponentType<LightfallProps> }> => {
  try {
    const mod = await import("@/components/ui/Lightfall");
    return { default: mod.Lightfall };
  } catch (err) {
    if (attempts > 1) {
      await new Promise((res) => setTimeout(res, 350));
      return loadLightfall(attempts - 1);
    }
    console.warn("[LightfallBackground] Dynamic chunk failed to load, falling back gracefully:", err);
    return { default: () => null };
  }
};

const Lightfall = dynamic(loadLightfall, {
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
    console.warn("[LightfallBackground] Visual effect error caught gracefully:", error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface LightfallBackgroundProps extends Partial<LightfallProps> {
  className?: string;
}

export function LightfallBackground({
  className = "",
  colors = ["#C29B72", "#e9bf93", "#9E7D63"],
  backgroundColor = "#141211",
  speed = 0.5,
  streakCount = 3,
  streakWidth = 1.1,
  streakLength = 1.1,
  glow = 1.1,
  density = 0.6,
  twinkle = 1,
  zoom = 3,
  backgroundGlow = 0.5,
  opacity = 0.85,
  ...rest
}: LightfallBackgroundProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <div
      style={{
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.78) 75%, rgba(0,0,0,0) 98%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.78) 75%, rgba(0,0,0,0) 98%)",
      }}
      className={`absolute top-0 inset-x-0 h-[880px] sm:h-[960px] lg:h-[1020px] pointer-events-none z-0 overflow-hidden ${className}`}
    >
      <SafeVisualBoundary>
        <Lightfall
          className="absolute inset-0 w-full h-full pointer-events-none"
          colors={colors}
          backgroundColor={isLight ? "#fcfaf6" : backgroundColor}
          speed={speed}
          streakCount={streakCount}
          streakWidth={streakWidth}
          streakLength={streakLength}
          glow={glow}
          density={density}
          twinkle={twinkle}
          zoom={zoom}
          backgroundGlow={backgroundGlow}
          opacity={isLight ? 0.45 : opacity}
          lightMode={isLight}
          mouseInteraction={true}
          mouseStrength={0.5}
          mouseRadius={1.2}
          {...rest}
        />
      </SafeVisualBoundary>

      {/* Atmospheric Soft Ambient Lighting Highlights */}
      <div className="absolute top-[20%] left-1/4 w-[600px] h-[450px] bg-[#C29B72]/[0.08] dark:bg-[#C29B72]/[0.15] blur-[160px] rounded-full pointer-events-none" />
      <div className="absolute top-[32%] right-1/4 w-[480px] h-[380px] bg-[#9E7D63]/[0.06] dark:bg-[#e9bf93]/[0.1] blur-[150px] rounded-full pointer-events-none" />

      {/* Subtle Vignette for cinematic depth */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#141211]/10 to-[#141211]/60 pointer-events-none dark:block hidden" />
    </div>
  );
}

export default LightfallBackground;

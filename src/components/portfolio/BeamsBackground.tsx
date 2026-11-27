"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { BeamsProps } from "@/components/ui/Beams";
import { useTheme } from "@/components/theme/ThemeProvider";

const loadBeams = async (attempts = 2): Promise<{ default: React.ComponentType<BeamsProps> }> => {
  try {
    const mod = await import("@/components/ui/Beams");
    return { default: mod.Beams };
  } catch (err) {
    if (attempts > 1) {
      await new Promise((res) => setTimeout(res, 350));
      return loadBeams(attempts - 1);
    }
    console.warn("[BeamsBackground] Dynamic chunk failed to load, falling back gracefully:", err);
    return { default: () => null };
  }
};

const Beams = dynamic(loadBeams, {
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
    console.warn("[BeamsBackground] Visual effect error caught gracefully:", error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface BeamsBackgroundProps extends Partial<BeamsProps> {
  className?: string;
}

/**
 * Wrapper for the official @react-bits/Beams-TS-TW WebGL2 background,
 * tuned for strong clarity across both Dark and Light themes in the hero showcase band.
 */
export function BeamsBackground({
  className = "",
  color,
  beamWidth = 148,
  rotation = 30,
  speed = 1.15,
  waveLength = 233,
  depth = 1.05,
  sharpness = 0.62,
  twist = 0.28,
  fillLight = 0.34,
  glow = 0.68,
  brightness,
  grain = 0.24,
  fade = 0.16,
  opacity,
  lightMode,
  mouseInteraction = true,
  mouseStrength = 1,
  intro = true,
  ...rest
}: BeamsBackgroundProps) {
  const { theme } = useTheme();
  const isLight = lightMode ?? theme === "light";
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 48%, rgba(0,0,0,0.35) 78%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 48%, rgba(0,0,0,0.35) 78%, rgba(0,0,0,0) 100%)",
      }}
      className={`absolute top-0 inset-x-0 h-[720px] sm:h-[820px] lg:h-[920px] pointer-events-none z-0 overflow-hidden ${className}`}
    >
      {/* Subtle radial glow underneath WebGL2 so the hero band has instant depth before hydration */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          isLight
            ? "bg-[radial-gradient(ellipse_75%_55%_at_65%_12%,rgba(2,132,199,0.11),transparent_70%)]"
            : "bg-[radial-gradient(ellipse_75%_55%_at_65%_12%,rgba(56,189,248,0.16),transparent_70%)]"
        }`}
      />

      <div className="absolute inset-0 pointer-events-none">
        <SafeVisualBoundary>
          <Beams
            className="pointer-events-none"
            color={color ?? (isLight ? "#0284c7" : "#38bdf8")}
            beamWidth={beamWidth}
            rotation={rotation}
            speed={speed}
            waveLength={waveLength}
            depth={depth}
            sharpness={sharpness}
            twist={twist}
            fillLight={fillLight}
            glow={glow}
            brightness={brightness ?? (isLight ? 1.45 : 1.75)}
            grain={grain}
            fade={fade}
            opacity={opacity ?? (isLight ? 0.56 : 0.85)}
            lightMode={isLight}
            mouseInteraction={mouseInteraction && !reducedMotion}
            mouseStrength={mouseStrength}
            intro={intro}
            paused={reducedMotion}
            {...rest}
          />
        </SafeVisualBoundary>
      </div>
    </div>
  );
}

export default BeamsBackground;

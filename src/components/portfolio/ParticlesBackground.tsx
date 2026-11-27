"use client";

import React from "react";
import dynamic from "next/dynamic";
import type { ParticlesProps } from "@/components/ui/Particles";
import { useTheme } from "@/components/theme/ThemeProvider";

const loadParticles = async (
  attempts = 2
): Promise<{ default: React.ComponentType<ParticlesProps> }> => {
  try {
    const mod = await import("@/components/ui/Particles");
    return { default: mod.default };
  } catch (err) {
    if (attempts > 1) {
      await new Promise((res) => setTimeout(res, 350));
      return loadParticles(attempts - 1);
    }
    console.warn("[ParticlesBackground] Dynamic chunk failed to load, falling back gracefully:", err);
    return { default: () => null };
  }
};

const Particles = dynamic(loadParticles, {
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
    console.warn("[ParticlesBackground] Visual effect error caught gracefully:", error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export interface ParticlesBackgroundProps extends Partial<ParticlesProps> {
  className?: string;
}

/**
 * Wrapper for the official @react-bits/Particles-TS-TW WebGL2 constellation background,
 * tuned for calm legibility in Dark and Light themes behind /contact.
 */
export function ParticlesBackground({
  className = "",
  particleCount = 135,
  particleSpread = 11,
  speed = 0.08,
  particleColors,
  moveParticlesOnHover = true,
  particleHoverFactor = 0.85,
  alphaParticles = true,
  particleBaseSize = 84,
  sizeRandomness = 0.85,
  cameraDistance = 21,
  disableRotation = false,
  shape = "circle",
  glow = 0.45,
  twinkle = 0.35,
  depthOfField = 0.2,
  connections = true,
  connectionDistance = 128,
  hoverEffect = "repel",
  hoverRadius = 135,
  clickBurst = false,
  drift = "none",
  opacity,
  lightMode,
  ...rest
}: ParticlesBackgroundProps) {
  const { theme } = useTheme();
  const isLight = lightMode ?? theme === "light";
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  const resolvedColors =
    particleColors ??
    (isLight
      ? ["#0284c7", "#0369a1", "#475569"]
      : ["#38bdf8", "#7dd3fc", "#cbd5e1"]);

  return (
    <div
      aria-hidden="true"
      style={{
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 52%, rgba(0,0,0,0.32) 82%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 52%, rgba(0,0,0,0.32) 82%, rgba(0,0,0,0) 100%)",
      }}
      className={`absolute top-0 inset-x-0 h-[760px] sm:h-[860px] lg:h-[940px] pointer-events-none z-0 overflow-hidden ${className}`}
    >
      {/* Subtle radial glow ensures soft atmospheric depth before WebGL chunk mounts */}
      <div
        className={`absolute inset-0 pointer-events-none ${
          isLight
            ? "bg-[radial-gradient(ellipse_75%_55%_at_72%_14%,rgba(2,132,199,0.09),transparent_70%)]"
            : "bg-[radial-gradient(ellipse_75%_55%_at_72%_14%,rgba(56,189,248,0.13),transparent_70%)]"
        }`}
      />

      <div className="absolute inset-0 pointer-events-none">
        <SafeVisualBoundary>
          <Particles
            className="pointer-events-none"
            particleCount={particleCount}
            particleSpread={particleSpread}
            speed={speed}
            particleColors={resolvedColors}
            moveParticlesOnHover={moveParticlesOnHover && !reducedMotion}
            particleHoverFactor={particleHoverFactor}
            alphaParticles={alphaParticles}
            particleBaseSize={particleBaseSize}
            sizeRandomness={sizeRandomness}
            cameraDistance={cameraDistance}
            disableRotation={disableRotation || reducedMotion}
            shape={shape}
            glow={glow}
            twinkle={twinkle}
            depthOfField={depthOfField}
            connections={connections}
            connectionDistance={connectionDistance}
            hoverEffect={hoverEffect}
            hoverRadius={hoverRadius}
            clickBurst={clickBurst}
            drift={drift}
            opacity={opacity ?? (isLight ? 0.65 : 0.88)}
            lightMode={isLight}
            paused={reducedMotion}
            {...rest}
          />
        </SafeVisualBoundary>
      </div>
    </div>
  );
}

export default ParticlesBackground;

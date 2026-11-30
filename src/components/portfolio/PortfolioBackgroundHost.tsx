"use client";

import dynamic from "next/dynamic";
import type { BackgroundModel } from "@/components/portfolio/ColorBendsBackground";

const ColorBendsBackground = dynamic(
  () =>
    import("@/components/portfolio/ColorBendsBackground").then(
      (m) => m.ColorBendsBackground
    ),
  { ssr: false }
);

const LightfallBackground = dynamic(
  () =>
    import("@/components/portfolio/LightfallBackground").then(
      (m) => m.LightfallBackground
    ),
  { ssr: false }
);

const GradientWavesBackground = dynamic(
  () =>
    import("@/components/portfolio/GradientWavesBackground").then(
      (m) => m.GradientWavesBackground
    ),
  { ssr: false }
);

const ScannerBackground = dynamic(
  () =>
    import("@/components/portfolio/ScannerBackground").then(
      (m) => m.ScannerBackground
    ),
  { ssr: false }
);

const BeamsBackground = dynamic(
  () =>
    import("@/components/portfolio/BeamsBackground").then(
      (m) => m.BeamsBackground
    ),
  { ssr: false }
);

const ParticlesBackground = dynamic(
  () =>
    import("@/components/portfolio/ParticlesBackground").then(
      (m) => m.ParticlesBackground
    ),
  { ssr: false }
);

const InteractiveDotGrid = dynamic(
  () =>
    import("@/components/ui/InteractiveDotGrid").then(
      (m) => m.InteractiveDotGrid
    ),
  { ssr: false }
);

export interface PortfolioBackgroundHostProps {
  showColorBends?: boolean;
  backgroundModel?: BackgroundModel;
  showLightfall?: boolean;
  showGradientWaves?: boolean;
  showScanner?: boolean;
  showDotGrid?: boolean;
  showBeams?: boolean;
  showParticles?: boolean;
  themeScheme?: "atelier" | "monochrome";
}

export function PortfolioBackgroundHost({
  showColorBends = false,
  backgroundModel,
  showLightfall = false,
  showGradientWaves = false,
  showScanner = false,
  showDotGrid = false,
  showBeams = false,
  showParticles = false,
  themeScheme = "monochrome",
}: PortfolioBackgroundHostProps) {
  return (
    <>
      {showColorBends && <ColorBendsBackground variant={backgroundModel} />}
      {showLightfall && <LightfallBackground />}
      {showGradientWaves && <GradientWavesBackground />}
      {showScanner && <ScannerBackground themeScheme={themeScheme} />}
      {showBeams && <BeamsBackground />}
      {showParticles && <ParticlesBackground />}
      {showDotGrid && (
        <div
          aria-hidden="true"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.75) 45%, rgba(0,0,0,0.18) 82%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.75) 45%, rgba(0,0,0,0.18) 82%, rgba(0,0,0,0) 100%)",
          }}
          className="fixed inset-0 z-0 pointer-events-none"
        >
          <InteractiveDotGrid accent="sky" dotSize={1.15} gap={22} proximity={130} />
        </div>
      )}
    </>
  );
}

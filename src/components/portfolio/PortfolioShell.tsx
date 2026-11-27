import { ReactNode } from "react";
import { getProfile, getFeaturedProjects, getQuickSearchProjects } from "@/lib/profile";
import { Navbar } from "@/components/portfolio/Navbar";
import { Footer } from "@/components/portfolio/Footer";
import { FloatingContactButton } from "@/components/portfolio/FloatingContactButton";
import { PublicCommandPalette } from "@/components/portfolio/PublicCommandPalette";
import {
  ColorBendsBackground,
  BackgroundModel,
} from "@/components/portfolio/ColorBendsBackground";
import { LightfallBackground } from "@/components/portfolio/LightfallBackground";
import { GradientWavesBackground } from "@/components/portfolio/GradientWavesBackground";
import { ScannerBackground } from "@/components/portfolio/ScannerBackground";
import { BeamsBackground } from "@/components/portfolio/BeamsBackground";
import { ParticlesBackground } from "@/components/portfolio/ParticlesBackground";
import { NoiseOverlay } from "@/components/portfolio/NoiseOverlay";
import { InteractiveDotGrid } from "@/components/ui/InteractiveDotGrid";
import { PageTransition } from "@/components/ui/PageTransition";
import { PublicAlertHost } from "@/components/ui/PublicAlertModal";
import { SmoothScrollProvider } from "@/components/portfolio/SmoothScrollProvider";

interface PortfolioShellProps {
  children: ReactNode;
  showColorBends?: boolean;
  showAurora?: boolean; // legacy alias
  backgroundModel?: BackgroundModel;
  showLightfall?: boolean;
  showGradientWaves?: boolean;
  showScanner?: boolean;
  showDotGrid?: boolean;
  showBeams?: boolean;
  showParticles?: boolean;
  showNoise?: boolean;
  themeScheme?: "atelier" | "monochrome";
}

export async function PortfolioShell({
  children,
  showColorBends = false,
  showAurora = false,
  backgroundModel,
  showLightfall = false,
  showGradientWaves = false,
  showScanner = false,
  showDotGrid = false,
  showBeams = false,
  showParticles = false,
  showNoise = true,
  themeScheme = "monochrome",
}: PortfolioShellProps) {
  const isColorBendsActive = showColorBends || showAurora;
  const isMono = themeScheme === "monochrome";
  const [profile, featuredProjects, searchProjects] = await Promise.all([
    getProfile(),
    getFeaturedProjects(5),
    getQuickSearchProjects(10),
  ]);
  const displayName = profile?.name || "Horizon";

  return (
    <SmoothScrollProvider>
      <div
        className={
          isMono
            ? "bg-mono-canvas font-sans text-mono-text-primary antialiased selection:bg-sky-500/30 selection:text-white relative min-h-screen overflow-x-hidden transition-colors duration-300"
            : "bg-white dark:bg-[#0b0f17] font-sans text-slate-900 dark:text-slate-100 antialiased selection:bg-sky-500/30 selection:text-white relative min-h-screen overflow-x-hidden transition-colors duration-300"
        }
      >
        {/* Dynamic Color Bends Background & Interactive Dot Matrix */}
        {isColorBendsActive && <ColorBendsBackground variant={backgroundModel} />}

        {/* Lightfall WebGL Kinetic Streaks Background */}
        {showLightfall && <LightfallBackground />}

        {/* Gradient Waves Raymarched 3D Plasma Background */}
        {showGradientWaves && <GradientWavesBackground />}

        {/* Scanner TS-TW WebGL Radar Background */}
        {showScanner && <ScannerBackground themeScheme={themeScheme} />}

        {/* Beams Architectural WebGL Ray Background (ReactBits-style) */}
        {showBeams && <BeamsBackground />}

        {/* Particles WebGL Constellation Background (ReactBits official) */}
        {showParticles && <ParticlesBackground />}

        {/* Interactive Blueprint Dot Grid Background (ReactBits-inspired 2D Canvas) */}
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

        {/* Tactile Analog Film Grain & Dotted Noise Overlay (Texture over reactive backgrounds) */}
        {showNoise && <NoiseOverlay />}

        {/* Global Universal Command Palette (⌘K / Ctrl+K) */}
        <PublicCommandPalette
          cvUrl={profile?.cvUrl}
          email={profile?.email}
          projects={searchProjects}
        />

        {/* Adaptive Seamless Header with underline active indicator */}
        <Navbar displayName={displayName} />

        {/* Page Content with smooth transition on route change */}
        <main className="relative z-10 w-full pt-20 sm:pt-24 min-h-[calc(100vh-140px)]">
          <PageTransition>
            {children}
          </PageTransition>
        </main>

        {/* Draggable Floating Contact Button (Default: Bottom-Right) */}
        <FloatingContactButton />
        <PublicAlertHost />

        {/* Shared Footer */}
        <Footer
          themeScheme={themeScheme}
          displayName={displayName}
          location={profile?.location}
          email={profile?.email}
          bio={profile?.bio}
          githubUrl={profile?.githubUrl || (profile?.githubUsername ? `https://github.com/${profile.githubUsername}` : null)}
          githubUsername={profile?.githubUsername}
          linkedinUrl={profile?.linkedinUrl}
          socialLinks={profile?.socialLinks}
          featuredProjects={featuredProjects}
          appEnvironment={profile?.appEnvironment}
          appNode={profile?.appNode}
        />
      </div>
    </SmoothScrollProvider>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroGreeting } from "@/components/portfolio/HeroGreeting";
import { RotatingStaggeredText, StaggeredText } from "@/components/ui/StaggeredText";
import { T } from "@/context/LanguageContext";

export interface HeroSectionProps {
  profile?: {
    name?: string | null;
    title?: string | null;
    availability?: string | null;
    socialProof?: string | null;
    heroDesc?: string | null;
    avatarUrl?: string | null;
  } | null;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const displayName = profile?.name || "Kaelen Vance";
  const rawTitle = profile?.title?.trim();

  // Support multi-title rotating headlines without hardcoded pollution
  const titleWords = (() => {
    if (!rawTitle) {
      return [
        "Systems Analyst & Solution Architect",
        "Digital Marketing & Growth Strategist",
        "Creative Technologist & UI Engineer",
        "Full-Stack Web Developer",
      ];
    }
    let list: string[] = [];
    if (rawTitle.includes("//")) {
      list = rawTitle.split("//");
    } else if (rawTitle.includes("|")) {
      list = rawTitle.split("|");
    } else if (rawTitle.includes("\n")) {
      list = rawTitle.split("\n");
    } else if (rawTitle.includes(",")) {
      list = rawTitle.split(",");
    } else {
      list = [rawTitle];
    }
    const filtered = list.map((s) => s.trim()).filter(Boolean);
    return filtered.length > 0 ? filtered : [rawTitle];
  })();

  const customAvailability = profile?.availability;
  const socialProofRaw = profile?.socialProof;
  const socialProofParts = socialProofRaw
    ? (socialProofRaw.includes("|") ? socialProofRaw.split("|") : socialProofRaw.split("//"))
    : null;
  const customSocialMain = socialProofParts?.[0]?.trim();
  const customSocialSub = socialProofParts?.[1]?.trim();
  const customPitch = profile?.heroDesc?.trim() || null;

  return (
    <section className="relative w-full pt-4 pb-0 overflow-hidden">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 relative">
        <div className="flex flex-col items-center text-center relative z-20">
          <HeroGreeting name={profile?.name || "Devan"} />
          <div className="mt-2 sm:mt-3 mb-6 min-h-[48px] sm:min-h-[56px] flex items-center justify-center">
            {titleWords.length > 1 ? (
              <RotatingStaggeredText
                words={titleWords}
                duration={3500}
                animationDuration={0.45}
                segmentBy="chars"
                direction="top"
                blur={true}
                delay={25}
                className="font-geist text-3xl sm:text-4xl lg:text-5xl text-sky-600 dark:text-sky-400 font-semibold tracking-tight text-center"
              />
            ) : (
              <StaggeredText
                text={titleWords[0]}
                as="span"
                segmentBy="chars"
                direction="top"
                blur={true}
                delay={25}
                duration={0.45}
                className="font-geist text-3xl sm:text-4xl lg:text-5xl text-sky-600 dark:text-sky-400 font-semibold tracking-tight text-center px-2"
              />
            )}
          </div>

          {/* Mobile-only View of Badges & Elevator Pitch (Placed cleanly above portrait) */}
          <div className="animate-hero-2 flex lg:hidden flex-col items-center gap-4 mb-6 max-w-md mx-auto text-center px-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-emerald-500/30 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-xs text-emerald-800 dark:text-emerald-200 font-medium">
                {customAvailability || <T k="hero.availableDefault" fallback="Available for systems advisory, creative projects & growth strategy" />}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 font-light leading-relaxed">
              {customPitch || <T k="hero.elevatorPitchDefault" fallback="Bridging structured systems analysis, modern web engineering, and creative marketing strategy to deliver measurable, high-impact digital solutions." />}
            </p>
            <div className="flex items-center gap-3">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky-500/10 hover:bg-sky-500/20 dark:bg-sky-500/20 dark:hover:bg-sky-500/30 text-sky-600 dark:text-sky-400 border border-sky-500/30 text-xs font-medium transition-all"
              >
                <span>
                  <T k="hero.viewWorks" fallback="View Works" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              </Link>
            </div>
          </div>
        </div>

        {/* Hero Visual Composition with Cutout Portrait and Flanking Cards */}
        <div className="relative w-full max-w-5xl mx-auto mt-2 min-h-[420px] sm:min-h-[480px] md:min-h-[520px] flex items-end justify-center">
          {/* Left Flanking Elements (Status Pill & Social Proof) */}
          <div className="animate-hero-card-left hidden lg:flex flex-col gap-4 absolute left-4 bottom-24 z-20 max-w-xs text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-zinc-900/90 backdrop-blur-md border border-emerald-500/30 shadow-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              <span className="font-sans text-xs text-emerald-800 dark:text-emerald-200 font-medium">
                {customAvailability || <T k="hero.availableDefault" fallback="Available for systems advisory, creative projects & growth strategy" />}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xl flex items-center gap-3">
              <div className="flex -space-x-2 shrink-0">
                <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-geist font-bold text-white">
                  {profile?.name ? profile.name.slice(0, 2).toUpperCase() : "DR"}
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-geist font-bold text-white">
                  SYS
                </div>
                <div className="w-8 h-8 rounded-full bg-sky-600 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-geist font-bold text-white">
                  MKT
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-zinc-900 dark:text-white font-geist">
                  {customSocialMain || <T k="hero.trustedMain" fallback="Multidisciplinary Portfolio" />}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">
                  {customSocialSub || <T k="hero.trustedSub" fallback="Systems, Content & Growth" />}
                </span>
              </div>
            </div>
          </div>

          {/* Center Hero Cutout Portrait: Cleanly anchored into the ribbon with cinematic rise reveal */}
          <div className="animate-hero-portrait relative z-10 flex flex-col justify-end items-center mx-auto">
            <div className="relative flex justify-center items-end">
              {/* Very Soft Ambient Depth Shadow */}
              <div className="absolute inset-x-8 top-14 bottom-6 rounded-full bg-black/20 dark:bg-black/35 blur-3xl pointer-events-none -z-10" />

              {/* Soft Radial Backlight Aura behind the cutout with synchronized bloom */}
              <div className="animate-hero-aura absolute inset-x-2 top-8 bottom-6 rounded-full bg-gradient-to-t from-transparent via-sky-500/20 to-slate-800/20 blur-3xl pointer-events-none -z-20" />

              {/* Cutout Portrait Image: 100% solid & opaque with soft contour drop-shadow */}
              <img
                src={profile?.avatarUrl || "/stitch/hero-portrait.png"}
                alt={displayName}
                fetchPriority="high"
                decoding="async"
                style={{
                  maskImage: "linear-gradient(to bottom, black 0%, black 85%, rgba(0,0,0,0.7) 93%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 85%, rgba(0,0,0,0.7) 93%, transparent 100%)",
                }}
                className="w-72 sm:w-96 md:w-[420px] lg:w-[460px] max-h-[480px] sm:max-h-[540px] md:max-h-[580px] object-contain object-bottom filter brightness-[1.02] contrast-[1.02] drop-shadow-[0_12px_24px_rgba(0,0,0,0.25)] dark:drop-shadow-[0_16px_36px_rgba(0,0,0,0.4)] block select-none pointer-events-none relative z-10"
              />
            </div>
          </div>

          {/* Right Flanking Elements (Elevator Pitch & CTA Button) */}
          <div className="animate-hero-card-right hidden lg:flex flex-col items-start gap-4 absolute right-2 xl:right-4 bottom-20 xl:bottom-24 z-20 max-w-xs text-left">
            <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/85 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xl">
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-slate-200 font-light leading-relaxed">
                {customPitch || <T k="hero.elevatorPitchDefault" fallback="Bridging structured systems analysis, modern web engineering, and creative marketing strategy to deliver measurable, high-impact digital solutions." />}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

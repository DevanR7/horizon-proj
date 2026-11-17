"use client";

import React, { useState, useEffect, useRef } from "react";
import { Terminal, Cpu } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

/**
 * Shapes for the Horizon vector mark
 */
const HORIZON_SHAPES = [
  {
    id: "blade-tl",
    d: "M1165.21 0l-208.5 0c-119.11,0 -204.19,56.06 -256.17,213.07l-179.78 543.05c145.27,-62.65 292.97,-104.87 435.95,-132.68l208.5 -623.45z",
    delay: "0ms",
  },
  {
    id: "horizon-sweep",
    d: "M222.09 1658.39c69.5,0 139,0 208.5,0 119.11,0 202.78,-56.54 256.17,-213.07l88.53 -259.56c129.82,-380.62 948.86,-448.13 1454.95,-160.28 -286.62,-269.35 -643.11,-385.39 -1065.02,-351.58 -417.55,33.46 -877.63,228.37 -1165.21,470.62 146.03,-63.52 292.78,-114.95 440.66,-147.2l-218.58 661.07z",
    delay: "50ms",
  },
  {
    id: "blade-tr",
    d: "M2051.55 0l-208.5 0c-119.11,0 -204.19,56.07 -256.17,213.07l-130.01 392.7c117.55,9.86 271.75,45.71 366.29,90.48l228.38 -696.25z",
    delay: "100ms",
  },
  {
    id: "blade-br",
    d: "M1108.43 1658.39l208.5 0c119.11,0 203.69,-56.23 256.17,-213.07l172.18 -514.66c-127.71,-30.07 -257.71,-38.2 -391,-14.91l-245.84 742.64z",
    delay: "150ms",
  },
];

const GLITCH_CHARS = "01#%&*<>=+/$?_@ZX";
const TARGET_TEXT = "PROJECT HORIZON";

export function PublicSiteIntro() {
  const { language, t } = useLanguage();
  const [activeLang, setActiveLang] = useState<"en" | "id">(language);

  // Synchronize immediately on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("horizon-lang") as "en" | "id" | null;
      if (stored === "en" || stored === "id") {
        setActiveLang(stored);
      } else {
        setActiveLang(language);
      }
    } catch {
      setActiveLang(language);
    }
  }, [language]);

  useEffect(() => {
    const handleLangChange = (e: Event) => {
      const customEvent = e as CustomEvent<"en" | "id">;
      if (customEvent.detail === "en" || customEvent.detail === "id") {
        setActiveLang(customEvent.detail);
      }
    };
    window.addEventListener("horizon-language-change", handleLangChange);
    return () => window.removeEventListener("horizon-language-change", handleLangChange);
  }, []);

  const isId = activeLang === "id";

  const getStatusText = (pct: number) => {
    if (pct < 35) {
      return isId
        ? t?.intro?.calibratingMatrix || "MENGALIBRASI MATRIKS GEOMETRIS..."
        : t?.intro?.calibratingMatrix || "CALIBRATING GEOMETRIC MATRIX...";
    } else if (pct < 75) {
      return isId
        ? t?.intro?.syncTelemetry || "MENYELARASKAN ALIRAN TELEMETRI..."
        : t?.intro?.syncTelemetry || "SYNCHRONIZING TELEMETRY STREAM...";
    } else if (pct < 100) {
      return isId
        ? t?.intro?.coreStabilized || "ENCLAVE INTI DISTABILKAN · 100%"
        : t?.intro?.coreStabilized || "CORE ENCLAVE STABILIZED · 100%";
    } else {
      return isId
        ? t?.intro?.systemOnline || "SISTEM ONLINE · MERAPAT KE NAVBAR"
        : t?.intro?.systemOnline || "SYSTEM ONLINE · DOCKING TO NAVBAR";
    }
  };

  const [phase, setPhase] = useState<"checking" | "intro" | "flying" | "landed" | "done">("checking");
  const [progress, setProgress] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [telemetryStatus, setTelemetryStatus] = useState(() =>
    language === "id" ? "MENGINISIALISASI ENCLAVE INTI" : "INITIALIZING CORE ENCLAVE"
  );

  const centerLockupRef = useRef<HTMLDivElement>(null);
  const [flightStyles, setFlightStyles] = useState<React.CSSProperties>({});

  // 1. Check session storage and prefers-reduced-motion on mount
  useEffect(() => {
    // Only run on client
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasSeen = sessionStorage.getItem("horizon_intro_seen");
    if (hasSeen === "true" || prefersReducedMotion) {
      setPhase("done");
      return;
    }

    // Begin intro
    setPhase("intro");

    // Disable background scrolling during intro
    document.body.style.overflow = "hidden";

    // Setup replay event listener for demo / manual replay
    const handleReplay = () => {
      sessionStorage.removeItem("horizon_intro_seen");
      setPhase("intro");
      setProgress(0);
      document.body.style.overflow = "hidden";
    };
    window.addEventListener("horizon:replay-intro", handleReplay);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("horizon:replay-intro", handleReplay);
    };
  }, []);

  // 2. Glitch character decode sequence
  useEffect(() => {
    if (phase !== "intro") return;

    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(
        TARGET_TEXT.split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < iteration) {
              return TARGET_TEXT[index];
            }
            return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
          })
          .join("")
      );

      if (iteration >= TARGET_TEXT.length) {
        clearInterval(interval);
      }
      iteration += 1 / 2; // Scramble speed
    }, 45);

    return () => clearInterval(interval);
  }, [phase]);

  // 3. Telemetry progress simulation
  useEffect(() => {
    if (phase !== "intro") return;

    const startTime = performance.now();
    const duration = 1800; // 1.8s intro before flight

    const step = () => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);

      setTelemetryStatus(getStatusText(pct));
      if (pct >= 100) {
        setTimeout(startFlight, 150);
        return;
      }

      requestAnimationFrame(step);
    };

    const raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // 4. Flight to Floating Navbar
  const startFlight = () => {
    if (!centerLockupRef.current) {
      finishIntro();
      return;
    }

    setPhase("flying");

    // Measure target on floating navbar
    const targetEl = document.getElementById("navbar-brand-target");
    const centerEl = centerLockupRef.current;

    const centerRect = centerEl.getBoundingClientRect();
    const targetRect = targetEl ? targetEl.getBoundingClientRect() : null;

    if (targetRect) {
      // Calculate delta from current center to target navbar position
      const deltaX = targetRect.left - centerRect.left;
      const deltaY = targetRect.top - centerRect.top;
      // Target logo size is ~26px vs intro logo ~56px
      const scale = Math.min(1, Math.max(0.42, targetRect.height / centerRect.height));

      setFlightStyles({
        transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scale})`,
        transformOrigin: "top left",
        transition: "transform 0.68s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.68s cubic-bezier(0.16, 1, 0.3, 1)",
      });
    } else {
      // Fallback coordinate if target not found (top left)
      setFlightStyles({
        transform: `translate3d(${-window.innerWidth * 0.38}px, ${-window.innerHeight * 0.44}px, 0) scale(0.45)`,
        transformOrigin: "top left",
        transition: "transform 0.68s cubic-bezier(0.16, 1, 0.3, 1)",
      });
    }

    // After flight completes (~700ms), transition to landed
    setTimeout(() => {
      setPhase("landed");
      // Let the navbar take over and fade out the overlay
      setTimeout(finishIntro, 450);
    }, 700);
  };

  const finishIntro = () => {
    document.body.style.overflow = "";
    sessionStorage.setItem("horizon_intro_seen", "true");
    setPhase("done");
  };

  // Keyboard shortcut: Press ESC to skip
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "done") {
        finishIntro();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase]);

  if (phase === "done" || phase === "checking") {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center select-none overflow-hidden transition-opacity duration-500 ${
        phase === "landed" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        backgroundColor: "#0b0f17",
      }}
      role="dialog"
      aria-label="Project Horizon Entrance"
    >
      {/* Background Ambient Aura */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-sky-500/20 via-slate-800/25 to-transparent rounded-full blur-[140px] pointer-events-none" />

      {/* Cyber Grid Pattern Background */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Scanline Sweep Effect */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          background: "linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%)",
          backgroundSize: "100% 4px",
        }}
      />

      {/* ─────────────────────────────────────────────────────────────
       * CENTER HERO LOCKUP (Logo + Glitch Text) that flies to Navbar
       * ──────────────────────────────────────────────────────────── */}
      <div
        ref={centerLockupRef}
        style={flightStyles}
        className="relative z-20 flex items-center gap-3.5 sm:gap-4.5 will-change-transform"
      >
        {/* Animated Horizon Logo Vector Mark */}
        <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center shrink-0">
          {/* Neon Ring Glow Pulse */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-sky-500/30 to-slate-700/25 blur-md animate-pulse" />
          <div className="absolute -inset-1 rounded-full border border-sky-500/30 animate-ping opacity-30 pointer-events-none" />

          {/* High-res Horizon Vector Mark */}
          <svg
            viewBox="0 0 2230.24 1658.39"
            xmlns="http://www.w3.org/2000/svg"
            className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible relative z-10"
          >
            {/* Layer 1: Vector Drafting Stroke Lines with neon glow */}
            {HORIZON_SHAPES.map((s) => (
              <path
                key={`stroke-${s.id}`}
                d={s.d}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="55"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="anim-form-stroke"
                style={{
                  animationDelay: s.delay,
                  filter: "drop-shadow(0 0 8px rgba(56, 189, 248, 0.8))",
                }}
              />
            ))}

            {/* Layer 2: Solid Fill Inking flooding in */}
            {HORIZON_SHAPES.map((s) => (
              <path
                key={`fill-${s.id}`}
                d={s.d}
                fill="#f8fafc"
                className="anim-form-fill"
                style={{
                  filter: "drop-shadow(0 0 12px rgba(248, 250, 252, 0.4))",
                }}
              />
            ))}
          </svg>
        </div>

        {/* Brand Text with Cyber Glitch Effect */}
        <div className="flex flex-col select-none">
          <div className="flex items-baseline gap-2">
            {/* GLITCH TEXT WRAPPER */}
            <div className="glitch-wrapper relative inline-block">
              {/* Main Visible Text */}
              <span className="font-sans font-extrabold text-xl sm:text-2xl lg:text-3xl tracking-wider text-[#f8fafc] flex items-center drop-shadow-[0_0_15px_rgba(248,250,252,0.3)]">
                {displayText || TARGET_TEXT}
              </span>

              {/* Cyan / Sky Glitch Clone Layer */}
              <span
                aria-hidden="true"
                className="glitch-layer-cyan font-sans font-extrabold text-xl sm:text-2xl lg:text-3xl tracking-wider select-none text-sky-400"
              >
                {displayText || TARGET_TEXT}
              </span>

              {/* Slate Glitch Clone Layer */}
              <span
                aria-hidden="true"
                className="glitch-layer-magenta font-sans font-extrabold text-xl sm:text-2xl lg:text-3xl tracking-wider select-none text-slate-400"
              >
                {displayText || TARGET_TEXT}
              </span>
            </div>

            {/* ARC Badge in Sky / Slate Accent */}
            <span className="font-sans text-xs sm:text-sm text-sky-400 font-bold tracking-widest px-1.5 py-0.5 rounded-sm bg-sky-950/40 border border-sky-500/35 shadow-[0_0_10px_rgba(56,189,248,0.25)]">
              ARC
            </span>
          </div>

          <span className="font-sans text-[10px] sm:text-[11px] text-slate-400 tracking-widest uppercase font-light mt-0.5">
            {isId ? t?.intro?.architectureEnclave || "Enklave Arsitektur" : t?.intro?.architectureEnclave || "Architecture Enclave"}
          </span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
       * BOTTOM TELEMETRY DOCK (Progress bar + Status details)
       * Fades out immediately as flight starts
       * ──────────────────────────────────────────────────────────── */}
      <div
        className={`absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-6 flex flex-col items-center gap-3 transition-all duration-300 ${
          phase === "flying" || phase === "landed" ? "opacity-0 translate-y-4 pointer-events-none" : "opacity-100 translate-y-0"
        }`}
      >
        {/* Futuristic Laser Progress Track */}
        <div className="w-full h-1 bg-slate-900/80 rounded-full overflow-hidden p-0 relative border border-slate-800 shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-slate-700 via-sky-500 to-sky-400 rounded-full transition-all duration-75 relative"
            style={{
              width: `${progress}%`,
              boxShadow: "0 0 12px rgba(56, 189, 248, 0.7)",
            }}
          />
        </div>

        {/* Telemetry Status Line */}
        <div className="w-full flex items-center justify-between text-[11px] font-geist font-medium tracking-wider text-slate-400">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
            <span className="text-[10px] text-sky-400 font-semibold">{telemetryStatus}</span>
          </span>
          <span className="text-slate-500 font-bold">{progress}%</span>
        </div>

        {/* Skip button */}
        <button
          onClick={finishIntro}
          className="mt-4 text-[10px] font-sans uppercase tracking-widest text-slate-400 hover:text-white px-3 py-1 rounded-full border border-slate-800 hover:border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer backdrop-blur-sm"
          title={isId ? t?.intro?.skipTitle || "Lewati intro langsung ke profil (ESC)" : t?.intro?.skipTitle || "Skip intro directly to profile (ESC)"}
        >
          <span>{isId ? t?.intro?.skipIntro || "Lewati Intro" : t?.intro?.skipIntro || "Skip Intro"}</span>
          <span className="text-[9px] text-slate-500 bg-white/5 px-1 rounded">ESC</span>
        </button>
      </div>
    </div>
  );
}

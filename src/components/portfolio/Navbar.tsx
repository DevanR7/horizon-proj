"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { AnimatedHorizonLogo } from "@/components/ui/AnimatedHorizonLogo";
import { InteractiveBrandText } from "@/components/portfolio/InteractiveBrandText";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";

interface NavbarProps {
  displayName?: string;
  projectsCount?: number;
}

export function Navbar({ displayName = "Horizon" }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { t, isSwitching } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: t.nav.about, href: "/about" },
    { label: t.nav.process, href: "/process" },
    { label: t.nav.projects, href: "/projects" },
    { label: t.nav.experience, href: "/experience" },
    { label: t.nav.certificates, href: "/certificates" },
    { label: t.nav.activities, href: "/activities" },
    { label: t.nav.contact, href: "/contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 flex flex-col items-center pointer-events-none transition-all duration-300 ${
        isScrolled ? "px-3 sm:px-6" : "px-4 sm:px-6 lg:px-8"
      }`}
    >
      {/* Tap-outside Backdrop */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/45 dark:bg-black/65 backdrop-blur-xs pointer-events-auto md:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <div
        className={`w-full flex flex-col items-center relative z-50 transition-all duration-300 ${
          isScrolled ? "max-w-[1200px]" : "max-w-7xl"
        }`}
      >
        <nav
          style={{
            width: isScrolled ? "min(100%, 1200px)" : "100%",
            maxWidth: isScrolled ? "1200px" : "1280px",
            marginTop: isScrolled ? "10px" : "0px",
            borderRadius: isScrolled ? "24px" : "0px",
            transitionProperty: "all",
            transitionDuration: "350ms",
            transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className={`pointer-events-auto w-full flex items-center justify-between border transition-all ${
            isScrolled
              ? "py-2 px-3 sm:px-6 backdrop-blur-2xl backdrop-saturate-150 bg-white/80 dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.06),inset_0_1px_0_0_rgba(255,255,255,0.8)] dark:shadow-[0_16px_40px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.06)]"
              : "py-4 sm:py-5 px-0 sm:px-2 backdrop-blur-none bg-transparent border-transparent shadow-none"
          }`}
        >
          {/* Brand Left: Logo + Responsive Brand Mark */}
          <div
            id="navbar-brand-target"
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 text-slate-900 dark:text-white"
          >
            <Link
              href="/"
              aria-label="Horizon Logo Home"
              className="flex items-center justify-center p-1 -m-1 rounded-md text-slate-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-400 transition-colors shrink-0"
            >
              <AnimatedHorizonLogo size={26} className="text-slate-900 dark:text-white" />
            </Link>

            <Link
              href="/"
              aria-label="Project Horizon Arc"
              className="flex items-center shrink-0 whitespace-nowrap"
            >
              {/* Full interactive 3D embossed typography on sm+ (>= 640px) */}
              <div className="hidden sm:inline-flex">
                <InteractiveBrandText />
              </div>
              {/* Sleek compact brand badge on mobile (< 640px) */}
              <div className="sm:hidden flex items-center gap-1.5 select-none">
                <span className="font-sans font-bold text-xs tracking-wider text-slate-900 dark:text-slate-100">
                  HORIZON
                </span>
                <span className="font-sans text-[8px] font-extrabold text-sky-600 dark:text-sky-400 tracking-widest px-1 py-0.5 rounded bg-sky-500/10 dark:bg-sky-500/20 border border-sky-500/25">
                  ARC
                </span>
              </div>
            </Link>
          </div>

          {/* Menu Items (Desktop): Underline active indicator */}
          <div className="hidden md:flex items-center gap-0.5 lg:gap-1 xl:gap-1.5">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href === "/process" && pathname.startsWith("/process")) ||
                (link.href === "/projects" &&
                  (pathname.startsWith("/project") || pathname.startsWith("/case-stud"))) ||
                (link.href === "/certificates" &&
                  (pathname.startsWith("/certificat") || pathname.startsWith("/certif"))) ||
                (link.href === "/activities" &&
                  (pathname.startsWith("/activit") || pathname.startsWith("/organiza")));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-1.5 lg:px-2.5 xl:px-3 py-1.5 text-[11px] lg:text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                    isActive
                      ? "text-slate-900 dark:text-white font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <span className="whitespace-nowrap"><Trans>{link.label}</Trans></span>
                  {isActive && (
                    <span className="absolute bottom-0 left-2.5 right-2.5 h-[2px] bg-sky-500 dark:bg-sky-400 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.5)] transition-all" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Actions: Space-efficient utility bar that always fits on mobile */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Language toggle: full pill on sm+, compact toggle on mobile */}
            <div className="hidden sm:flex items-center shrink-0">
              <LanguageToggle variant="pill" />
            </div>
            <div className="sm:hidden flex items-center shrink-0">
              <LanguageToggle variant="compact" />
            </div>

            {/* Light / Dark Mode Toggle (always visible on mobile & desktop) */}
            <ThemeToggle className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 shrink-0" />

            {/* Mobile Menu Toggle Button (Hamburger / Close with smooth morph) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`md:hidden min-h-[44px] min-w-[44px] p-2 rounded-xl transition-all shrink-0 cursor-pointer flex items-center justify-center ${
                isScrolled
                  ? "bg-white/70 dark:bg-slate-900/70 backdrop-blur-md text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-sky-500/40 active:scale-95"
                  : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 border border-transparent active:scale-95"
              }`}
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              <motion.div
                animate={{ rotate: mobileMenuOpen ? 90 : 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex items-center justify-center"
              >
                {mobileMenuOpen ? (
                  <X className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                ) : (
                  <Menu className="w-4 h-4" />
                )}
              </motion.div>
            </button>
          </div>

          {/* Smooth Shimmer Indicator on Language Change */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isSwitching ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="absolute bottom-0 left-4 right-4 h-[2px] bg-gradient-to-r from-transparent via-sky-500 dark:via-sky-400 to-transparent pointer-events-none"
          />
        </nav>

        {/* Smooth Animated Mobile Menu Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              key="mobile-nav-menu"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: -10,
                scale: 0.98,
                transition: { duration: 0.2, ease: [0.32, 0.72, 0, 1] },
              }}
              transition={{
                type: "spring",
                damping: 28,
                stiffness: 350,
                mass: 0.8,
              }}
              className="pointer-events-auto md:hidden w-full max-w-xl mt-2 p-3 sm:p-4 rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl backdrop-saturate-150 border border-slate-200/80 dark:border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.7)] flex flex-col gap-1.5 z-50 overflow-hidden"
            >
              {/* System telemetry indicator */}
              <div className="flex items-center justify-between px-3 py-1 border-b border-slate-200/60 dark:border-slate-800 text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                <span>Navigation Index</span>
                <span className="flex items-center gap-1.5 text-emerald-500 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Active</span>
                </span>
              </div>

              {/* Nav Links with staggered entrance */}
              <div className="flex flex-col gap-1">
                {navLinks.map((link, idx) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href === "/process" && pathname.startsWith("/process")) ||
                    (link.href === "/projects" &&
                      (pathname.startsWith("/project") || pathname.startsWith("/case-stud"))) ||
                    (link.href === "/certificates" &&
                      (pathname.startsWith("/certificat") || pathname.startsWith("/certif"))) ||
                    (link.href === "/activities" &&
                      (pathname.startsWith("/activit") || pathname.startsWith("/organiza")));
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.025 * (idx + 1), duration: 0.18 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all flex items-center justify-between ${
                          isActive
                            ? "text-sky-600 dark:text-sky-400 font-semibold bg-sky-500/10 dark:bg-sky-500/20 shadow-xs border border-sky-500/25"
                            : "text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5"
                        }`}
                      >
                        <span className="tracking-wide"><Trans>{link.label}</Trans></span>
                        {isActive ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 opacity-60" />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X, Search } from "lucide-react";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { AnimatedHorizonLogo } from "@/components/ui/AnimatedHorizonLogo";
import { InteractiveBrandText } from "@/components/portfolio/InteractiveBrandText";
import { useLanguage, Trans } from "@/context/LanguageContext";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { openPublicCommandPalette } from "@/components/portfolio/PublicCommandPalette";

interface NavbarProps {
  displayName?: string;
  projectsCount?: number;
}

export function Navbar({ displayName = "Horizon" }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const { t, isSwitching, language } = useLanguage();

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
    { label: t.nav.projects, href: "/projects" },
    { label: t.nav.experience, href: "/experience" },
    { label: t.nav.certificates, href: "/certificates" },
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
            className="fixed inset-0 z-40 bg-black/45 dark:bg-black/65 backdrop-blur-xs pointer-events-auto lg:hidden"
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
            marginTop: isScrolled ? "12px" : "0px",
            borderRadius: isScrolled ? "24px" : "0px",
            transitionProperty: "all",
            transitionDuration: "350ms",
            transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className={`pointer-events-auto w-full flex items-center justify-between transition-all ${
            isScrolled
              ? "py-2 px-4 sm:px-6 backdrop-blur-2xl backdrop-saturate-[180%] bg-white/55 dark:bg-slate-950/50 shadow-[0_14px_40px_-8px_rgba(15,23,42,0.14)] dark:shadow-[0_18px_44px_-8px_rgba(0,0,0,0.6)]"
              : "py-4 sm:py-5 px-0 sm:px-2 backdrop-blur-none bg-transparent shadow-none"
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
                <span className="font-sans text-[8px] font-extrabold text-sky-700 dark:text-sky-400 tracking-widest px-1 py-0.5 rounded bg-sky-500/10 dark:bg-sky-500/20 border border-sky-500/25">
                  ARC
                </span>
              </div>
            </Link>
          </div>

          {/* Menu Items (Desktop): Spring layoutId active & hover underline */}
          <LayoutGroup id="desktop-navbar">
            <div
              onMouseLeave={() => setHoveredHref(null)}
              className="hidden lg:flex items-center gap-1 xl:gap-2"
            >
              {navLinks.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href === "/projects" &&
                    (pathname.startsWith("/project") || pathname.startsWith("/case-stud"))) ||
                  (link.href === "/certificates" &&
                    (pathname.startsWith("/certificat") || pathname.startsWith("/certif"))) ||
                  (link.href === "/experience" &&
                    (pathname.startsWith("/activit") || pathname.startsWith("/organiza")));
                const isHovered = hoveredHref === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onMouseEnter={() => setHoveredHref(link.href)}
                    onFocus={() => setHoveredHref(link.href)}
                    onBlur={() => setHoveredHref(null)}
                    className={`relative px-2 xl:px-3 py-2 min-h-[40px] inline-flex items-center text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                      isActive
                        ? "text-slate-950 dark:text-white font-semibold"
                        : "text-slate-800 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <span className="relative z-10 whitespace-nowrap">
                      <Trans>{link.label}</Trans>
                    </span>
                    {isHovered && !isActive && (
                      <motion.span
                        layoutId="navbar-hover-line"
                        aria-hidden="true"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 460, damping: 36 }
                        }
                        className="absolute bottom-0 left-2.5 right-2.5 h-[2px] rounded-full bg-slate-900/30 dark:bg-white/35"
                      />
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-indicator"
                        aria-hidden="true"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 34 }
                        }
                        className="absolute bottom-0 left-2.5 right-2.5 h-[2px] bg-sky-500 dark:bg-sky-400 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.5)]"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </LayoutGroup>

          {/* Right Actions: Space-efficient utility bar */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language toggle: compact space-efficient switcher */}
            <LanguageToggle variant="compact" />

            {/* Light / Dark Mode Toggle (always visible on mobile & desktop) */}
            <ThemeToggle className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-xl text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 shrink-0" />

            {/* Mobile Menu Toggle Button (Labeled Menu control >= 44px touch target) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl transition-all shrink-0 cursor-pointer flex items-center justify-center gap-1.5 text-xs font-medium ${
                isScrolled
                  ? "bg-white/55 dark:bg-slate-900/55 backdrop-blur-md text-slate-900 dark:text-slate-100 hover:text-slate-950 dark:hover:text-white active:scale-95"
                  : "text-slate-900 dark:text-slate-100 hover:text-slate-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 active:scale-95"
              }`}
              aria-label={t.nav.toggleMenu || "Toggle Navigation Menu"}
              aria-expanded={mobileMenuOpen}
            >
              <motion.div
                animate={{ rotate: mobileMenuOpen ? 90 : 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex items-center justify-center"
              >
                {mobileMenuOpen ? (
                  <X className="w-4 h-4 text-sky-700 dark:text-sky-400" aria-hidden="true" />
                ) : (
                  <Menu className="w-4 h-4" aria-hidden="true" />
                )}
              </motion.div>
              <span>{mobileMenuOpen ? (language === "id" ? "Tutup" : "Close") : "Menu"}</span>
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
              className="pointer-events-auto lg:hidden w-full max-w-xl mt-2 p-3 sm:p-4 rounded-3xl bg-white/75 dark:bg-slate-950/75 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_20px_50px_rgba(0,0,0,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.7)] flex flex-col gap-1.5 z-50 overflow-hidden"
            >
              {/* Navigation header */}
              <div className="flex items-center justify-between px-3 py-1 border-b border-slate-200/60 dark:border-slate-800 text-[11px] font-geist font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
                <span>{language === "id" ? "Menu Navigasi" : "Navigation Menu"}</span>
                <span className="font-geist font-semibold text-[11px] text-slate-600 dark:text-slate-400 tracking-wider">
                  HORIZON ARC
                </span>
              </div>

              {/* Mobile Quick Command Palette Trigger */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openPublicCommandPalette();
                }}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer mb-1"
              >
                <div className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>{language === "id" ? "Cari Halaman & Aksi Cepat..." : "Search Pages & Quick Actions..."}</span>
                </div>
                <kbd className="px-1.5 py-0.5 rounded text-[10px] font-geist font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-500">
                  ⌘K
                </kbd>
              </button>

              {/* Nav Links with staggered entrance */}
              <div className="flex flex-col gap-1">
                {navLinks.map((link, idx) => {
                  const isActive =
                    pathname === link.href ||
                    (link.href === "/projects" &&
                      (pathname.startsWith("/project") || pathname.startsWith("/case-stud"))) ||
                    (link.href === "/certificates" &&
                      (pathname.startsWith("/certificat") || pathname.startsWith("/certif"))) ||
                    (link.href === "/experience" &&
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
                        className={`min-h-[44px] px-3.5 py-2.5 rounded-2xl text-xs font-medium transition-all flex items-center justify-between ${
                          isActive
                            ? "text-sky-700 dark:text-sky-400 font-semibold bg-sky-500/10 dark:bg-sky-500/20 shadow-xs border border-sky-500/25"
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

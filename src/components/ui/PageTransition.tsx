"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

interface PageTransitionProps {
  children: ReactNode;
}

/**
 * Ultra-smooth page transition with:
 * 1. Silk fade & subtle vertical glide on route change (hardware-accelerated, zero blur/jitter)
 * 2. Glowing top progress line indicator for instant route responsiveness
 * 3. Automatic clean reset to top of page
 */
export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    // Flash the sleek top progress indicator on route change
    setNavigating(true);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

    const timer = setTimeout(() => {
      setNavigating(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <>
      {/* Sleek Top Navigation Progress Bar */}
      <div
        className="fixed top-0 left-0 right-0 h-[2.5px] z-[9999] pointer-events-none transition-opacity duration-300"
        style={{ opacity: navigating ? 1 : 0 }}
      >
        <div
          className="h-full bg-gradient-to-r from-[#9E7D63] via-[#C29B72] to-[#e9bf93] shadow-[0_0_10px_rgba(194,155,114,0.7)]"
          style={{
            width: navigating ? "100%" : "0%",
            transition: navigating ? "width 0.4s cubic-bezier(0.16, 1, 0.3, 1)" : "none",
          }}
        />
      </div>

      {/* Page Content Container with key-based smooth enter */}
      <div
        key={pathname}
        className="animate-page-enter w-full"
        style={{ willChange: "opacity, transform" }}
      >
        {children}
      </div>
    </>
  );
}

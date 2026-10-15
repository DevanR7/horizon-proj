"use client";

import { useRef, useCallback } from "react";

interface InteractiveBrandTextProps {
  className?: string;
  showSubtitle?: boolean;
}

/**
 * InteractiveBrandText — Cursor-Aware Floating & Embossed ("Timbul") Typography
 *
 * Efek Gerakan:
 * 1. Floating Wave: Setiap huruf pada "PROJECT HORIZON ARC" terangkat mengambang
 *    (floating lift translateY & translateZ) secara dinamis mengikuti koordinat presisi kursor.
 * 2. Timbul / Embossed Relief: Efek kedalaman 3D fisik (directional text-shadow & light highlight)
 *    yang terbentuk dari sudut datangnya kursor, menciptakan sensasi teks timbul yang nyata.
 * 3. Mandiri & Terpisah: Interaksi kursor sepenuhnya terisolasi pada area teks ini,
 *    tanpa mengganggu atau memicu animasi pada logo.
 */
export function InteractiveBrandText({
  className = "",
  showSubtitle = false,
}: InteractiveBrandTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Split title and badge into characters while maintaining structure
  const brandTitle = "PROJECT HORIZON";
  const badgeText = "ARC";

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const relX = e.clientX - containerRect.left;
    const relY = e.clientY - containerRect.top;
    const radius = 55; // Interaction radius around cursor in pixels
    const radiusSq = radius * radius;

    charRefs.current.forEach((el) => {
      if (!el) return;
      const charCenterX = el.offsetLeft + el.offsetWidth / 2;
      const charCenterY = el.offsetTop + el.offsetHeight / 2;
      const distX = relX - charCenterX;
      const distY = relY - charCenterY;
      const distSq = distX * distX + distY * distY;

      if (distSq < radiusSq) {
        const dist = Math.sqrt(distSq);
        const proximity = 1 - dist / radius; // 0 to 1
        const lift = Math.sin(proximity * Math.PI * 0.5) * 4.0; // up to 4px lift
        const scale = 1 + proximity * 0.08;

        // Directional emboss vector (away from cursor position)
        const embossX = -(distX / radius) * 2.0;
        const embossY = -(distY / radius) * 2.0;

        el.style.transform = `translateY(-${lift.toFixed(2)}px) translateZ(${Math.round(lift * 3)}px) scale(${scale.toFixed(3)})`;
        // Double-layer shadow: Crisp light edge facing cursor + soft bronze shadow opposite
        el.style.textShadow = `
          ${embossX.toFixed(1)}px ${embossY.toFixed(1)}px 3px rgba(194, 155, 114, 0.45),
          ${(-embossX * 0.5).toFixed(1)}px ${(-embossY * 0.5).toFixed(1)}px 1px rgba(255, 255, 255, 0.6)
        `;
        el.style.transition = "transform 0.08s ease-out, text-shadow 0.08s ease-out";
      } else {
        el.style.transform = "translateY(0px) translateZ(0px) scale(1)";
        el.style.textShadow = "none";
        el.style.transition = "all 0.28s cubic-bezier(0.16, 1, 0.3, 1)";
      }
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    charRefs.current.forEach((el) => {
      if (!el) return;
      el.style.transform = "translateY(0px) translateZ(0px) scale(1)";
      el.style.textShadow = "none";
      el.style.transition = "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)";
    });
  }, []);

  let globalCharIndex = 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative inline-flex flex-col select-none cursor-pointer py-0.5 px-1 rounded-md transition-colors ${className}`}
      style={{ perspective: 1000 }}
    >
      <div className="flex items-baseline gap-1.5 pointer-events-auto">
        {/* Main Title: "PROJECT HORIZON" */}
        <span className="font-sans font-semibold text-xs sm:text-sm tracking-wider text-[#1e1b19] dark:text-[#F5F2EB] flex items-center">
          {brandTitle.split("").map((char, i) => {
            if (char === " ") {
              return <span key={`space-${i}`} className="inline-block w-1.5" />;
            }

            const charIndex = globalCharIndex++;
            return (
              <span
                key={`title-${i}`}
                ref={(el) => {
                  charRefs.current[charIndex] = el;
                }}
                className="inline-block will-change-transform"
                style={{
                  transform: "translateY(0px) translateZ(0px) scale(1)",
                  transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {char}
              </span>
            );
          })}
        </span>

        {/* ARC Badge: "ARC" */}
        <span className="font-sans text-[9px] sm:text-[10px] text-[#8f663c] dark:text-[#e9bf93] font-bold tracking-wider flex items-center">
          {badgeText.split("").map((char, i) => {
            const charIndex = globalCharIndex++;
            return (
              <span
                key={`badge-${i}`}
                ref={(el) => {
                  charRefs.current[charIndex] = el;
                }}
                className="inline-block will-change-transform"
                style={{
                  transform: "translateY(0px) translateZ(0px) scale(1)",
                  transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {char}
              </span>
            );
          })}
        </span>
      </div>

      {showSubtitle && (
        <span className="font-sans text-[11px] text-zinc-500 dark:text-zinc-400 text-left mt-0.5 tracking-normal">
          &copy; {new Date().getFullYear()} Project Horizon Arc. Engineered with precision.
        </span>
      )}
    </div>
  );
}

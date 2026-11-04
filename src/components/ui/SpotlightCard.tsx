"use client";

import React, { useRef, useState, useCallback, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  borderSpotlightColor?: string;
  size?: number;
  tilt?: boolean;
  maxTilt?: number;
}

/**
 * SpotlightCard — Interactive Cursor-Tracking Spotlight Card (React Bits pattern)
 *
 * Casts a responsive, quiet radial spotlight and illuminated hairline border
 * that follows the user's cursor across the surface.
 */
export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(194, 155, 114, 0.10)",
  borderSpotlightColor = "rgba(194, 155, 114, 0.45)",
  size = 350,
  tilt = false,
  maxTilt = 5,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [opacity, setOpacity] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const card = cardRef.current;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setPosition({ x, y });

      if (tilt) {
        const normX = (x / rect.width) * 2 - 1;
        const normY = (y / rect.height) * 2 - 1;
        const rotateX = -normY * maxTilt;
        const rotateY = normX * maxTilt;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;
        card.style.transition = "transform 0.08s ease-out";
      }
    },
    [tilt, maxTilt]
  );

  const handleMouseEnter = useCallback(() => {
    setOpacity(1);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setOpacity(0);
    const card = cardRef.current;
    if (card && tilt) {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      card.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
    }
  }, [tilt]);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative rounded-2xl overflow-hidden bg-white/90 dark:bg-[#181614]/90 backdrop-blur-md border border-stone-200/80 dark:border-[#262320] transition-colors duration-200",
        className
      )}
      {...props}
    >
      {/* 1. Hairline Border Spotlight Overlay */}
      <div
        className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300 z-10"
        style={{
          opacity,
          background: `radial-gradient(${size}px circle at ${position.x}px ${position.y}px, ${borderSpotlightColor}, transparent 70%)`,
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
          padding: "1px",
        }}
      />

      {/* 2. Surface Ambient Glow Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-0"
        style={{
          opacity,
          background: `radial-gradient(${size * 1.2}px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 80%)`,
        }}
      />

      {/* 3. Card Content */}
      <div className="relative z-1 h-full flex flex-col justify-between">
        {children}
      </div>
    </div>
  );
}

export default SpotlightCard;


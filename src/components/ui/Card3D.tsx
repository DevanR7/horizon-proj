"use client";

import React, { useRef, useCallback } from "react";
import Link from "next/link";

interface Card3DProps {
  href: string;
  className?: string;
  children: React.ReactNode;
  maxTilt?: number;
  glowColor?: string;
}

/**
 * Card3D — Interactive Real-Time 3D Tilt Card
 *
 * Implements cursor-reactive 3D rotation, dynamic depth parallax (translateZ),
 * adaptive specular glare that tracks the mouse pointer, and directional drop shadows.
 */
export function Card3D({
  href,
  className = "",
  children,
  maxTilt = 13,
  glowColor = "rgba(168, 85, 247, 0.22)",
}: Card3DProps) {
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      const card = cardRef.current;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Normalized coordinates from -1 (top/left) to +1 (bottom/right)
      const normX = (x / rect.width) * 2 - 1;
      const normY = (y / rect.height) * 2 - 1;

      // 3D rotation angles
      const rotateX = -normY * maxTilt;
      const rotateY = normX * maxTilt;

      // Specular glare position in percentages
      const glareX = (x / rect.width) * 100;
      const glareY = (y / rect.height) * 100;

      // Dynamic directional shadow
      const shadowX = -normX * 14;
      const shadowY = -normY * 14 + 8;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03) translateZ(8px)`;
      card.style.boxShadow = `${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px 30px -6px ${glowColor}, 0 16px 32px -8px rgba(0, 0, 0, 0.28)`;
      card.style.transition = "transform 0.08s ease-out, box-shadow 0.08s ease-out";

      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle 240px at ${glareX}% ${glareY}%, ${glowColor}, transparent 75%)`;
        glareRef.current.style.opacity = "1";
        glareRef.current.style.transition = "opacity 0.15s ease-out";
      }
    },
    [maxTilt, glowColor]
  );

  const handleMouseEnter = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transition = "transform 0.15s ease-out, box-shadow 0.15s ease-out";
  }, []);

  const handleMouseLeave = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;

    card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1) translateZ(0px)";
    card.style.boxShadow = "";
    card.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s ease";

    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
      glareRef.current.style.transition = "opacity 0.4s ease";
    }
  }, []);

  return (
    <div className="relative w-full [perspective:1000px]">
      <Link
        ref={cardRef}
        href={href}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`relative will-change-transform select-none overflow-hidden [transform-style:preserve-3d] ${className}`}
      >
        {/* Real-time Specular Glare Overlay */}
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 opacity-0 transition-opacity duration-300 rounded-[inherit]"
        />

        {/* Card Content with 3D Parallax Support */}
        <div className="relative z-10 w-full h-full flex flex-col justify-between [transform-style:preserve-3d]">
          {children}
        </div>
      </Link>
    </div>
  );
}

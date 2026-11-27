"use client";

import React, { useRef, useState, useCallback, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface MagnetProps {
  children: ReactNode;
  className?: string;
  range?: number;
  strength?: number;
}

/**
 * Magnet — Subtle interactive spring cursor attractor (fine-pointer desktop only)
 */
export function Magnet({
  children,
  className = "",
  range = 36,
  strength = 0.2,
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const prefersReduced = useReducedMotion();

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReduced || e.pointerType === "touch") return;
      if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) {
        return;
      }

      const el = ref.current;
      if (!el) return;
      const { left, top, width, height } = el.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;
      const distX = e.clientX - centerX;
      const distY = e.clientY - centerY;
      const dist = Math.hypot(distX, distY);

      if (dist < range + width / 2) {
        setPosition({ x: distX * strength, y: distY * strength });
      } else {
        setPosition({ x: 0, y: 0 });
      }
    },
    [range, strength, prefersReduced]
  );

  const handlePointerLeave = useCallback(() => {
    setPosition({ x: 0, y: 0 });
  }, []);

  if (prefersReduced) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 360, damping: 26, mass: 0.5 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default Magnet;

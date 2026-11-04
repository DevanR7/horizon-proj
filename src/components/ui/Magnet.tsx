"use client";

import React, { useRef, useState, useCallback, type ReactNode } from "react";
import { motion } from "motion/react";

export interface MagnetProps {
  children: ReactNode;
  className?: string;
  range?: number;
  strength?: number;
}

/**
 * Magnet — Subtle interactive spring cursor attractor (React Bits pattern)
 */
export function Magnet({
  children,
  className = "",
  range = 40,
  strength = 0.22,
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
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
    [range, strength]
  );

  const handleMouseLeave = useCallback(() => {
    setPosition({ x: 0, y: 0 });
  }, []);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 350, damping: 25, mass: 0.5 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default Magnet;


"use client";

import { useState, useEffect, useRef } from "react";

interface AnimatedHorizonLogoProps {
  className?: string;
  size?: number;
  isHovered?: boolean;
}

/**
 * Animated Horizon Logo — Concept: Logo Construction & Vector Drafting ("Bagaimana Logonya Kebentuk")
 *
 * Efek Gerakan:
 * 1. Drafting Outlines: Bentuk-bentuk logo mulai terurai dalam posisi drafting (exploded view)
 *    dan garis konturnya terlukis secara real-time melalui vector stroke drafting.
 * 2. Spatial Convergence: Masing-masing dari 4 bilah geometris (pilar kiri, kurva cakrawala,
 *    pilar kanan, dan bilah bawah) meluncur presisi ke titik pertemuannya.
 * 3. Inking Solid: Begitu garis outline menutup kontur dan mengunci posisi, warna solid
 *    mengisi bentuk logo secara mulus ("inked") menjadi logo solid yang utuh dan presisi.
 *
 * Murni memainkan bentuk logo asli, tanpa ornamen kotak/HUD luar, dan tanpa efek neon/blur.
 */
export function AnimatedHorizonLogo({
  className = "",
  size = 28,
  isHovered: propHovered,
}: AnimatedHorizonLogoProps) {
  const [internalHovered, setInternalHovered] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const isHovered = propHovered !== undefined ? propHovered : internalHovered;
  const prevHovered = useRef(isHovered);

  useEffect(() => {
    if (isHovered && !prevHovered.current) {
      setAnimKey((k) => k + 1);
    }
    prevHovered.current = isHovered;
  }, [isHovered]);

  // 4 Vector Shapes that compose the Horizon 'H' mark:
  const shapes = [
    {
      id: "blade-tl",
      d: "M1165.21 0l-208.5 0c-119.11,0 -204.19,56.06 -256.17,213.07l-179.78 543.05c145.27,-62.65 292.97,-104.87 435.95,-132.68l208.5 -623.45z",
      animClass: "anim-form-p0",
      delay: "0ms",
    },
    {
      id: "horizon-sweep",
      d: "M222.09 1658.39c69.5,0 139,0 208.5,0 119.11,0 202.78,-56.54 256.17,-213.07l88.53 -259.56c129.82,-380.62 948.86,-448.13 1454.95,-160.28 -286.62,-269.35 -643.11,-385.39 -1065.02,-351.58 -417.55,33.46 -877.63,228.37 -1165.21,470.62 146.03,-63.52 292.78,-114.95 440.66,-147.2l-218.58 661.07z",
      animClass: "anim-form-p1",
      delay: "40ms",
    },
    {
      id: "blade-tr",
      d: "M2051.55 0l-208.5 0c-119.11,0 -204.19,56.07 -256.17,213.07l-130.01 392.7c117.55,9.86 271.75,45.71 366.29,90.48l228.38 -696.25z",
      animClass: "anim-form-p2",
      delay: "80ms",
    },
    {
      id: "blade-br",
      d: "M1108.43 1658.39l208.5 0c119.11,0 203.69,-56.23 256.17,-213.07l172.18 -514.66c-127.71,-30.07 -257.71,-38.2 -391,-14.91l-245.84 742.64z",
      animClass: "anim-form-p3",
      delay: "120ms",
    },
  ];

  return (
    <div
      className={`relative inline-flex items-center justify-center cursor-pointer select-none transition-transform duration-300 ease-out ${
        isHovered ? "scale-105" : "scale-100"
      } ${className}`}
      onMouseEnter={() => setInternalHovered(true)}
      onMouseLeave={() => setInternalHovered(false)}
      style={{
        width: size,
        height: size,
      }}
    >
      {/* ─── Resting (Idle) Complete Solid Logo ─── */}
      {!isHovered && (
        <svg
          viewBox="0 0 2230.24 1658.39"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full overflow-visible fill-current"
        >
          {shapes.map((s) => (
            <path key={s.id} d={s.d} />
          ))}
        </svg>
      )}

      {/* ─── Active Hover: Construction & Formation Transition ─── */}
      {isHovered && (
        <div key={animKey} className="relative w-full h-full">
          {/* Layer 1: Vector Drafting Stroke Lines (Draws outlines of shapes) */}
          <svg
            viewBox="0 0 2230.24 1658.39"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
          >
            {shapes.map((s) => (
              <g key={`stroke-${s.id}`} className={s.animClass}>
                <path
                  d={s.d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="50"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="anim-form-stroke"
                  style={{ animationDelay: s.delay }}
                />
              </g>
            ))}
          </svg>

          {/* Layer 2: Solid Fill Inking (Floods in smoothly as shapes lock) */}
          <svg
            viewBox="0 0 2230.24 1658.39"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full overflow-visible fill-current"
          >
            {shapes.map((s) => (
              <g key={`fill-${s.id}`} className={s.animClass}>
                <path
                  d={s.d}
                  className="anim-form-fill"
                />
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}

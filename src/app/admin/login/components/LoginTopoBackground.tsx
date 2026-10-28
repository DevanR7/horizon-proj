"use client";

import React from "react";

/**
 * LoginTopoBackground
 * Clean, structured topographic contour waves background without AI-slop blur orbs.
 * Conforms to .agents/rules/anti-ai-slop-design.md (Anti-Pola 4).
 */
export function LoginTopoBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none">
      {/* Clean Background Canvas (Subtle gradient without massive blur blobs) */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#ede9fe] via-[#e0d7fe] to-[#d0bdfc] dark:from-[#14121a] dark:via-[#100e16] dark:to-[#0a090e] transition-colors duration-300" />

      {/* Topographic Contour Vector Waves */}
      <svg
        className="absolute inset-0 w-full h-full text-violet-900/15 dark:text-violet-300/10"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Layered concentric undulating contour curves */}
        {/* Wave Set 1 (Top-Left Flow) */}
        <path
          d="M-200,100 C200,80 400,280 800,220 C1200,160 1400,320 1800,260"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 8"
          opacity="0.4"
        />
        <path
          d="M-200,160 C220,140 420,340 820,280 C1220,220 1420,380 1800,320"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <path
          d="M-200,220 C240,200 440,400 840,340 C1240,280 1440,440 1800,380"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <path
          d="M-200,280 C260,260 460,460 860,400 C1260,340 1460,500 1800,440"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <path
          d="M-200,340 C280,320 480,520 880,460 C1280,400 1480,560 1800,500"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.6"
        />

        {/* Wave Set 2 (Mid-Bottom Flow) */}
        <path
          d="M-200,450 C300,550 600,350 1000,520 C1350,650 1550,520 1800,580"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <path
          d="M-200,520 C320,620 620,420 1020,590 C1370,720 1570,590 1800,650"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <path
          d="M-200,590 C340,690 640,490 1040,660 C1390,790 1590,660 1800,720"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <path
          d="M-200,660 C360,760 660,560 1060,730 C1410,860 1610,730 1800,790"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <path
          d="M-200,730 C380,830 680,630 1080,800 C1430,930 1630,800 1800,860"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="6 6"
          opacity="0.4"
        />

        {/* Dynamic Fluid Loops */}
        <path
          d="M100,-100 C350,150 450,450 300,750 C180,980 50,1100 -50,1200"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <path
          d="M200,-100 C450,150 550,450 400,750 C280,980 150,1100 50,1200"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <path
          d="M300,-100 C550,150 650,450 500,750 C380,980 250,1100 150,1200"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.5"
        />

        {/* Right Corner Topo Ring Flow */}
        <path
          d="M1100,-100 C1300,200 1600,300 1800,350"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <path
          d="M1000,-100 C1200,200 1500,320 1800,420"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <path
          d="M900,-100 C1100,200 1400,350 1800,490"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.5"
        />
        <path
          d="M800,-100 C1000,200 1300,380 1800,560"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.4"
        />
      </svg>
    </div>
  );
}

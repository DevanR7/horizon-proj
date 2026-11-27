"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface Dot {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  glow: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  strength: number;
}

export interface InteractiveDotGridProps {
  className?: string;
  dotSize?: number;
  gap?: number;
  proximity?: number;
  shockStrength?: number;
  shockRadius?: number;
  accent?: "sky" | "rose";
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function InteractiveDotGrid({
  className,
  dotSize = 1.15,
  gap = 24,
  proximity = 155,
  shockStrength = 4.5,
  shockRadius = 240,
  accent = "sky",
}: InteractiveDotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animationFrameId: number | null = null;
    let lastTimestamp = performance.now();
    let width = 0;
    let height = 0;
    let dpr = 1;

    let dots: Dot[] = [];
    const shockwaves: Shockwave[] = [];
    const activeIndices: number[] = [];

    // Raw pointer target & smooth interpolated virtual pointer
    const targetMouse = {
      x: -1000,
      y: -1000,
      active: false,
      energy: 0,
    };

    const smoothMouse = {
      x: -1000,
      y: -1000,
      vx: 0,
      vy: 0,
      energy: 0,
    };

    const initGrid = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(width / gap) + 1;
      const rows = Math.ceil(height / gap) + 1;
      const offsetX = (width % gap) / 2;
      const offsetY = (height % gap) / 2;

      dots = [];
      for (let i = 0; i < cols; i++) {
        const x = offsetX + i * gap;
        for (let j = 0; j < rows; j++) {
          const y = offsetY + j * gap;
          dots.push({
            originX: x,
            originY: y,
            x,
            y,
            vx: 0,
            vy: 0,
            glow: 0,
          });
        }
      }
    };

    const renderFrame = (now: number, scheduleNext: boolean) => {
      const dt = Math.min(Math.max((now - lastTimestamp) / 1000, 0.001), 0.045);
      lastTimestamp = now;

      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");
      const isSky = accent === "sky";

      // Frame-rate independent exponential pointer smoothing (silky across 60Hz-144Hz)
      if (!prefersReduced && targetMouse.active && targetMouse.x > -500) {
        if (smoothMouse.x < -500) {
          smoothMouse.x = targetMouse.x;
          smoothMouse.y = targetMouse.y;
        }
        const followRate = 1 - Math.exp(-11 * dt);
        const prevX = smoothMouse.x;
        const prevY = smoothMouse.y;

        smoothMouse.x += (targetMouse.x - smoothMouse.x) * followRate;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * followRate;
        smoothMouse.vx = (smoothMouse.x - prevX) / dt;
        smoothMouse.vy = (smoothMouse.y - prevY) / dt;

        // Keep a subtle presence aura even when cursor glides or pauses gently
        targetMouse.energy *= Math.exp(-1.8 * dt);
        smoothMouse.energy += (Math.max(0.32, targetMouse.energy) - smoothMouse.energy) * (1 - Math.exp(-7 * dt));
      } else {
        targetMouse.energy = 0;
        smoothMouse.energy *= Math.exp(-5 * dt);
        smoothMouse.vx *= Math.exp(-8 * dt);
        smoothMouse.vy *= Math.exp(-8 * dt);
        if (smoothMouse.energy < 0.003) {
          smoothMouse.energy = 0;
          if (!targetMouse.active) {
            smoothMouse.x = -1000;
            smoothMouse.y = -1000;
          }
        }
      }

      // Subtle atmospheric spotlight under smoothed pointer
      if (!prefersReduced && smoothMouse.energy > 0.01 && smoothMouse.x > -500) {
        const glowRadius = proximity * 1.35;
        const glowGrad = ctx.createRadialGradient(
          smoothMouse.x,
          smoothMouse.y,
          0,
          smoothMouse.x,
          smoothMouse.y,
          glowRadius
        );
        if (isSky) {
          if (isDark) {
            glowGrad.addColorStop(0, `rgba(56, 189, 248, ${0.075 * smoothMouse.energy})`);
            glowGrad.addColorStop(0.55, `rgba(14, 165, 233, ${0.028 * smoothMouse.energy})`);
            glowGrad.addColorStop(1, "rgba(11, 15, 23, 0)");
          } else {
            glowGrad.addColorStop(0, `rgba(2, 132, 199, ${0.055 * smoothMouse.energy})`);
            glowGrad.addColorStop(0.55, `rgba(56, 189, 248, ${0.02 * smoothMouse.energy})`);
            glowGrad.addColorStop(1, "rgba(248, 249, 255, 0)");
          }
        } else {
          if (isDark) {
            glowGrad.addColorStop(0, `rgba(107, 8, 30, ${0.14 * smoothMouse.energy})`);
            glowGrad.addColorStop(0.55, `rgba(128, 0, 32, ${0.04 * smoothMouse.energy})`);
            glowGrad.addColorStop(1, "rgba(9, 9, 11, 0)");
          } else {
            glowGrad.addColorStop(0, `rgba(128, 0, 32, ${0.07 * smoothMouse.energy})`);
            glowGrad.addColorStop(0.55, `rgba(244, 63, 94, ${0.025 * smoothMouse.energy})`);
            glowGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          }
        }
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Advance Gaussian shockwaves smoothly with dt
      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        sw.radius += sw.speed * (dt * 60);
        if (sw.radius > sw.maxRadius) {
          shockwaves.splice(s, 1);
        }
      }

      // Critically damped spring constants (zero bounce/jitter, pure liquid deceleration)
      const OMEGA = 8.5;
      const STIFFNESS = OMEGA * OMEGA;
      const DAMPING = 2.05 * OMEGA;
      const PROXIMITY_SQ = proximity * proximity;
      const GLOW_DECAY = 1 - Math.exp(-8 * dt);

      const dotsLength = dots.length;
      let activeCount = 0;

      ctx.beginPath();

      for (let i = 0; i < dotsLength; i++) {
        const dot = dots[i];
        let targetX = dot.originX;
        let targetY = dot.originY;
        let targetGlow = 0;

        if (!prefersReduced) {
          // 1. Continuous C1 Raised-Cosine Pointer Field (zero harsh cutoff edge)
          if (smoothMouse.energy > 0.005 && smoothMouse.x > -500) {
            const dx = dot.originX - smoothMouse.x;
            const dy = dot.originY - smoothMouse.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < PROXIMITY_SQ) {
              const dist = Math.sqrt(distSq);
              const u = dist / proximity;
              // Raised-cosine envelope: 0 slope at both center and boundary
              const envelope = 0.5 * (1 + Math.cos(Math.PI * u));

              if (dist > 0.5) {
                const nx = dx / dist;
                const ny = dy / dist;
                // Smooth radial core damping avoids singularity under exact cursor center
                const coreSmooth = Math.min(1, dist / 24);
                const pushMag = envelope * coreSmooth * 7.0 * smoothMouse.energy;

                // Subtle directional wake clamped safely so fast sweeps stay fluid
                const wakeX = Math.max(-4, Math.min(4, smoothMouse.vx * 0.0045)) * envelope;
                const wakeY = Math.max(-4, Math.min(4, smoothMouse.vy * 0.0045)) * envelope;

                targetX += nx * pushMag + wakeX;
                targetY += ny * pushMag + wakeY;
              }

              targetGlow = Math.max(targetGlow, envelope * smoothMouse.energy);
            }
          }

          // 2. Smooth Gaussian Click Ripple
          for (let s = 0; s < shockwaves.length; s++) {
            const sw = shockwaves[s];
            const dxSw = dot.originX - sw.x;
            const dySw = dot.originY - sw.y;
            const distSw = Math.hypot(dxSw, dySw);
            const diff = distSw - sw.radius;
            const sigma = 24;
            const wave = Math.exp(-(diff * diff) / (2 * sigma * sigma));
            const fade = Math.max(0, 1 - sw.radius / sw.maxRadius);

            if (wave > 0.02 && distSw > 0.5) {
              const nx = dxSw / distSw;
              const ny = dySw / distSw;
              const ripplePush = wave * fade * sw.strength * 2.2;
              targetX += nx * ripplePush;
              targetY += ny * ripplePush;
              targetGlow = Math.max(targetGlow, wave * fade);
            }
          }

          // 3. Critically Damped Integration toward smooth target
          const ax = (targetX - dot.x) * STIFFNESS - dot.vx * DAMPING;
          const ay = (targetY - dot.y) * STIFFNESS - dot.vy * DAMPING;

          dot.vx += ax * dt;
          dot.vy += ay * dt;
          dot.x += dot.vx * dt;
          dot.y += dot.vy * dt;
          dot.glow += (targetGlow - dot.glow) * GLOW_DECAY;

          const errX = dot.originX - dot.x;
          const errY = dot.originY - dot.y;

          if (
            targetX === dot.originX &&
            targetY === dot.originY &&
            Math.abs(errX) < 0.015 &&
            Math.abs(errY) < 0.015 &&
            Math.abs(dot.vx) < 0.05 &&
            Math.abs(dot.vy) < 0.05 &&
            dot.glow < 0.01
          ) {
            dot.x = dot.originX;
            dot.y = dot.originY;
            dot.vx = 0;
            dot.vy = 0;
            dot.glow = 0;
          }
        }

        const dispSq = (dot.x - dot.originX) ** 2 + (dot.y - dot.originY) ** 2;
        if (!prefersReduced && (dispSq > 0.002 || dot.glow > 0.01)) {
          activeIndices[activeCount++] = i;
        } else {
          ctx.moveTo(dot.x + dotSize, dot.y);
          ctx.arc(dot.x, dot.y, dotSize, 0, Math.PI * 2);
        }
      }

      // Base resting colors
      const baseR = isSky ? (isDark ? 148 : 15) : isDark ? 255 : 0;
      const baseG = isSky ? (isDark ? 163 : 23) : isDark ? 255 : 0;
      const baseB = isSky ? (isDark ? 184 : 42) : isDark ? 255 : 0;
      const baseA = isSky ? (isDark ? 0.16 : 0.11) : isDark ? 0.25 : 0.16;

      ctx.fillStyle = `rgba(${baseR}, ${baseG}, ${baseB}, ${baseA})`;
      ctx.fill();

      // Seamless color & radius interpolation for active dots (zero binary opacity snap)
      for (let d = 0; d < activeCount; d++) {
        const dot = dots[activeIndices[d]];
        const disp = Math.hypot(dot.x - dot.originX, dot.y - dot.originY);
        const t = Math.min(1, Math.max(dot.glow, disp / 6.5));
        const currentRadius = dotSize + t * 0.9;

        let r: number;
        let g: number;
        let b: number;
        let a: number;

        if (isSky) {
          const targetR = isDark ? 56 : 2;
          const targetG = isDark ? 189 : 132;
          const targetB = isDark ? 248 : 199;
          const targetA = isDark ? 0.72 : 0.62;
          r = Math.round(lerp(baseR, targetR, t));
          g = Math.round(lerp(baseG, targetG, t));
          b = Math.round(lerp(baseB, targetB, t));
          a = lerp(baseA, targetA, t);
        } else if (isDark) {
          r = Math.round(lerp(baseR, 255, t));
          g = Math.round(lerp(baseG, 178, t));
          b = Math.round(lerp(baseB, 182, t));
          a = lerp(baseA, 0.9, t);
        } else {
          r = Math.round(lerp(baseR, 128, t));
          g = Math.round(lerp(baseG, 0, t));
          b = Math.round(lerp(baseB, 32, t));
          a = lerp(baseA, 0.85, t);
        }

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, currentRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
        ctx.fill();
      }

      const needsMoreFrames =
        !prefersReduced &&
        (activeCount > 0 ||
          shockwaves.length > 0 ||
          smoothMouse.energy > 0.004 ||
          targetMouse.active);

      if (scheduleNext && needsMoreFrames) {
        animationFrameId = requestAnimationFrame((ts) => renderFrame(ts, true));
      } else {
        animationFrameId = null;
      }
    };

    const wakeLoop = () => {
      if (prefersReduced) return;
      if (animationFrameId === null) {
        lastTimestamp = performance.now();
        animationFrameId = requestAnimationFrame((ts) => renderFrame(ts, true));
      }
    };

    initGrid();
    renderFrame(performance.now(), false);

    const handleResize = () => {
      initGrid();
      renderFrame(performance.now(), false);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      const prevX = targetMouse.x < -500 ? e.clientX : targetMouse.x;
      const prevY = targetMouse.y < -500 ? e.clientY : targetMouse.y;
      const moveDist = Math.hypot(e.clientX - prevX, e.clientY - prevY);

      targetMouse.x = e.clientX;
      targetMouse.y = e.clientY;
      targetMouse.active = true;
      targetMouse.energy = Math.min(1.0, Math.max(targetMouse.energy, 0.35) + moveDist * 0.012);
      wakeLoop();
    };

    const handlePointerLeave = () => {
      targetMouse.active = false;
      targetMouse.energy = 0;
    };

    const handleClick = (e: MouseEvent) => {
      if (prefersReduced) return;
      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: shockRadius,
        speed: 4.5,
        strength: shockStrength,
      });
      targetMouse.energy = Math.max(targetMouse.energy, 0.85);
      wakeLoop();
    };

    const themeObserver = new MutationObserver(() => {
      renderFrame(performance.now(), false);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    window.addEventListener("click", handleClick, { passive: true });

    return () => {
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
      themeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("click", handleClick);
    };
  }, [dotSize, gap, proximity, shockStrength, shockRadius, accent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    />
  );
}

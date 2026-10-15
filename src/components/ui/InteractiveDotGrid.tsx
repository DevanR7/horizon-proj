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
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  strength: number;
}

interface InteractiveDotGridProps {
  className?: string;
  dotSize?: number;
  gap?: number;
  proximity?: number;
  shockStrength?: number;
  shockRadius?: number;
}

export function InteractiveDotGrid({
  className,
  dotSize = 0.75,
  gap = 10,
  proximity = 110,
  shockStrength = 4.5,
  shockRadius = 220,
}: InteractiveDotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let dpr = 1;

    let dots: Dot[] = [];
    const shockwaves: Shockwave[] = [];
    // Pre-allocated array for displaced dots to avoid GC allocations in 60fps render loop
    const displacedIndices: number[] = [];

    // Smooth mouse position, velocity & active motion energy
    const mouse = {
      x: -1000,
      y: -1000,
      prevX: -1000,
      prevY: -1000,
      vx: 0,
      vy: 0,
      motion: 0, // 0 = resting calm, >0 = actively in motion
      active: false,
    };

    // Smooth lagging aura spotlight
    const aura = {
      x: -1000,
      y: -1000,
      intensity: 0,
    };

    // Initialize or re-create dense micro dot grid on resize
    const initGrid = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);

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
          });
        }
      }
    };

    initGrid();
    window.addEventListener("resize", initGrid, { passive: true });

    // Track mouse movement: compute velocity and pump motion energy gently
    const handlePointerMove = (e: PointerEvent) => {
      const clientX = e.clientX;
      const clientY = e.clientY;

      if (mouse.prevX === -1000) {
        mouse.prevX = clientX;
        mouse.prevY = clientY;
      } else {
        mouse.prevX = mouse.x;
        mouse.prevY = mouse.y;
      }

      mouse.x = clientX;
      mouse.y = clientY;

      const dx = mouse.x - mouse.prevX;
      const dy = mouse.y - mouse.prevY;
      const instantSpeed = Math.hypot(dx, dy);

      // Calmer low-pass velocity (smoother, avoids sharp leaps)
      mouse.vx += (dx - mouse.vx) * 0.18;
      mouse.vy += (dy - mouse.vy) * 0.18;

      // Gentle, gradual motion accumulation
      mouse.motion = Math.min(mouse.motion + Math.min(instantSpeed * 0.025, 0.15), 1.0);
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
      mouse.x = -1000;
      mouse.y = -1000;
      mouse.vx = 0;
      mouse.vy = 0;
      mouse.motion = 0;
    };

    // Click creates a gentle, slow shockwave ripple
    const handleClick = (e: MouseEvent) => {
      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: shockRadius,
        speed: 5,
        strength: shockStrength,
      });
      mouse.motion = 0.7;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    window.addEventListener("click", handleClick, { passive: true });

    // Physics parameters: gentle spring, high viscous damping (silky smooth, slower fluid return)
    const SPRING = 0.020;
    const FRICTION = 0.935;
    const PROXIMITY_SQ = proximity * proximity;

    // Animation loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");

      // Silky, gradual motion decay
      mouse.motion *= 0.965;
      if (mouse.motion < 0.001) {
        mouse.motion = 0;
        mouse.vx = 0;
        mouse.vy = 0;
      }

      // Smooth spotlight aura tracking active motion
      if (mouse.active && mouse.motion > 0 && mouse.x > -500) {
        aura.x += (mouse.x - aura.x) * 0.08;
        aura.y += (mouse.y - aura.y) * 0.08;
        aura.intensity += (mouse.motion - aura.intensity) * 0.10;

        if (aura.intensity > 0.01) {
          const glowGrad = ctx.createRadialGradient(
            aura.x,
            aura.y,
            0,
            aura.x,
            aura.y,
            proximity * 1.15
          );
          if (isDark) {
            glowGrad.addColorStop(0, `rgba(107, 8, 30, ${0.16 * aura.intensity})`);
            glowGrad.addColorStop(0.5, `rgba(128, 0, 32, ${0.05 * aura.intensity})`);
            glowGrad.addColorStop(1, "rgba(9, 9, 11, 0)");
          } else {
            glowGrad.addColorStop(0, `rgba(128, 0, 32, ${0.08 * aura.intensity})`);
            glowGrad.addColorStop(0.5, `rgba(244, 63, 94, ${0.03 * aura.intensity})`);
            glowGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          }
          ctx.fillStyle = glowGrad;
          ctx.fillRect(0, 0, width, height);
        }
      } else {
        aura.intensity *= 0.88;
      }

      // Update shockwaves
      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        sw.radius += sw.speed;
        if (sw.radius > sw.maxRadius) {
          shockwaves.splice(s, 1);
        }
      }

      // Update dots physics & batch resting dots into a single canvas Path2D/subpath
      const dotsLength = dots.length;
      let displacedCount = 0;

      ctx.beginPath();

      for (let i = 0; i < dotsLength; i++) {
        const dot = dots[i];

        // 1. Motion-Activated Cursor Displacement:
        // Only active when mouse is actively MOVING. When stationary, force is 0!
        if (mouse.active && mouse.motion > 0 && mouse.x > -500) {
          const dxMouse = dot.originX - mouse.x;
          const dyMouse = dot.originY - mouse.y;
          const distSq = dxMouse * dxMouse + dyMouse * dyMouse;

          if (distSq < PROXIMITY_SQ) {
            const dist = Math.sqrt(distSq);
            const factor = 1 - dist / proximity;
            // Motion factor ensures dots relax completely if movement stops
            const eased = factor * factor * mouse.motion;

            const angle = Math.atan2(dyMouse, dxMouse);
            // Slower, softer radial push
            const radialPush = eased * 1.5;

            // Soft velocity drag
            const dragX = mouse.vx * factor * 0.16 * mouse.motion;
            const dragY = mouse.vy * factor * 0.16 * mouse.motion;

            dot.vx += Math.cos(angle) * radialPush + dragX;
            dot.vy += Math.sin(angle) * radialPush + dragY;
          }
        }

        // 2. Shockwave Ripple
        for (let s = 0; s < shockwaves.length; s++) {
          const sw = shockwaves[s];
          const dxSw = dot.originX - sw.x;
          const dySw = dot.originY - sw.y;
          const distSw = Math.hypot(dxSw, dySw);
          const diff = Math.abs(distSw - sw.radius);

          if (diff < 26) {
            const waveIntensity = (1 - diff / 26) * (1 - sw.radius / sw.maxRadius);
            const waveAngle = Math.atan2(dySw, dxSw);
            const force = waveIntensity * sw.strength * 1.2;

            dot.vx += Math.cos(waveAngle) * force;
            dot.vy += Math.sin(waveAngle) * force;
          }
        }

        // 3. Elastic Spring Return to Resting Position (slower, viscous return)
        const springDx = dot.originX - dot.x;
        const springDy = dot.originY - dot.y;

        dot.vx += springDx * SPRING;
        dot.vy += springDy * SPRING;

        dot.vx *= FRICTION;
        dot.vy *= FRICTION;

        dot.x += dot.vx;
        dot.y += dot.vy;

        // Snapping: When stationary and nearly at rest, smoothly lock cleanly to origin
        if (
          mouse.motion === 0 &&
          Math.abs(dot.vx) < 0.002 &&
          Math.abs(dot.vy) < 0.002 &&
          Math.abs(springDx) < 0.02 &&
          Math.abs(springDy) < 0.02
        ) {
          dot.x = dot.originX;
          dot.y = dot.originY;
          dot.vx = 0;
          dot.vy = 0;
        }

        // 4. Visual rendering partitioning
        const dispX = dot.x - dot.originX;
        const dispY = dot.y - dot.originY;
        const dispSq = dispX * dispX + dispY * dispY;

        if (dispSq > 0.003) {
          // Dot is actively displaced -> collect for separate glowing pass
          displacedIndices[displacedCount++] = i;
        } else {
          // Dot is at resting position -> batch into single Path for max 60fps performance
          ctx.moveTo(dot.x + dotSize, dot.y);
          ctx.arc(dot.x, dot.y, dotSize, 0, Math.PI * 2);
        }
      }

      // Draw all resting micro-dots in one single GPU draw call!
      ctx.fillStyle = isDark
        ? "rgba(255, 255, 255, 0.25)"
        : "rgba(0, 0, 0, 0.16)";
      ctx.fill();

      // Draw active displaced dots individually with glowing colors and gentle scale
      for (let d = 0; d < displacedCount; d++) {
        const dot = dots[displacedIndices[d]];
        const dispX = dot.x - dot.originX;
        const dispY = dot.y - dot.originY;
        const displacement = Math.hypot(dispX, dispY);

        const intensity = Math.min(displacement / 5, 1);
        const currentRadius = dotSize + intensity * 0.8; // Gentle bulge up to ~1.55px

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, currentRadius, 0, Math.PI * 2);

        if (isDark) {
          // Neon rose / glowing crimson
          const r = Math.round(255 - (1 - intensity) * 35);
          const g = Math.round(178 - (1 - intensity) * 60);
          const b = Math.round(182 - (1 - intensity) * 60);
          const a = 0.35 + intensity * 0.65;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`;
        } else {
          // Rich burgundy for light mode
          const a = 0.30 + intensity * 0.65;
          ctx.fillStyle = `rgba(128, 0, 32, ${a})`;
        }
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", initGrid);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("click", handleClick);
    };
  }, [dotSize, gap, proximity, shockStrength, shockRadius]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    />
  );
}

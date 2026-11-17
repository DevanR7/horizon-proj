"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";

const ColorBends = dynamic(() => import("@/components/ui/ColorBends"), {
  ssr: false,
});

export type BackgroundModel = "color-bends" | "vct" | "topographic" | "quantum";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * ACTIVE_BACKGROUND_MODEL
 * ─────────────────────────────────────────────────────────────────────────────
 * Model aktif untuk ColorBendsBackground:
 * - "color-bends": Model Utama — Color Bends (Three.js Fluid Chromatic Warp)
 * - "vct"        : Model 1 — VCT Prismatic Energy (Tactical slant ribbons with chromatic RGB split)
 * - "topographic": Model 2 — Cybernetic Topographic Warp (Terrain isohypse elevation lines & gravity well)
 * - "quantum"    : Model 4 — Kinetic Quantum Sweep (Laser filaments, telemetry scanline & photon pulses)
 */
export const ACTIVE_BACKGROUND_MODEL: BackgroundModel = "color-bends";

export interface ColorBendsBackgroundProps {
  className?: string;
  variant?: BackgroundModel;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. SHADER DEFINITIONS (WebGL Motion Shaders)
// ─────────────────────────────────────────────────────────────────────────────

const VERTEX_SHADER_SOURCE = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Model 2: Cybernetic Topographic Warp
const TOPOGRAPHIC_FRAGMENT_SHADER = `
  precision mediump float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_mouse_activity;

  mat2 rot2D(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  // Procedural harmonic 3D elevation field
  float elevationField(vec2 p, float t) {
    float e1 = sin(p.x * 1.5 + t * 0.35) * cos(p.y * 1.3 - t * 0.28);
    float e2 = sin(p.x * 3.0 - p.y * 2.2 + t * 0.52) * 0.45;
    float e3 = cos(p.x * 4.6 + p.y * 3.4 - t * 0.38) * 0.22;
    float e4 = sin(length(p * 2.0) - t * 0.65) * 0.30;
    return e1 + e2 + e3 + e4;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

    // Isometric / Oblique perspective tilt (~-22 degrees)
    mat2 slant = rot2D(radians(-22.0));
    vec2 p = slant * uv;
    p.y *= 1.32; // Oblique aspect compression for 3D isometric terrain view

    float t = u_time * 0.36;

    // Mouse gravitational topographic distortion (gravitational elevation peak / well)
    vec2 m = slant * ((u_mouse - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y));
    m.y *= 1.32;
    float mDist = length(p - m);
    float mouseElevation = exp(-mDist * 3.8) * 0.72 * u_mouse_activity;

    // Compute terrain elevation
    float h = elevationField(p, t) + mouseElevation;
    float elev = h * 0.5 + 0.5;

    // Contour frequency (density of elevation isolines)
    float contourDensity = 14.0;
    float contourCoord = elev * contourDensity;
    float fracCoord = abs(fract(contourCoord) - 0.5);

    // Crisp analytical isolines
    float lineWidth = 0.085;
    float line = smoothstep(lineWidth, 0.012, fracCoord);

    // Major Index Contours (every 4th contour line is thicker & highlighted)
    float majorCoord = abs(fract(contourCoord * 0.25) - 0.5);
    float majorLine = smoothstep(0.12, 0.02, majorCoord);

    // Elevation gradient coloring
    vec3 deepNoir = vec3(0.025, 0.015, 0.055);
    vec3 valleyColor = vec3(0.38, 0.20, 0.88);   // Electric Indigo / Purple (#6366f1)
    vec3 peakColor = vec3(0.12, 0.86, 0.80);     // Cybernetic Cyan / Neon Teal (#14b8a6)
    vec3 laserWhite = vec3(0.96, 0.98, 1.0);     // Major contour laser highlight

    vec3 terrainGradient = mix(valleyColor, peakColor, smoothstep(0.18, 0.82, elev));

    // Shading & Ambient contour glow
    float glow = exp(-fracCoord * 4.2) * 0.36;

    vec3 col = deepNoir;
    col += terrainGradient * (line * 0.75 + glow * 0.48);
    col += laserWhite * (majorLine * line * 0.85);

    // Mouse topological beacon excitation
    float mGlow = exp(-mDist * 4.5) * 0.45 * u_mouse_activity;
    col += mix(peakColor, laserWhite, 0.6) * mGlow;

    float alphaMask = (line * 0.85 + majorLine * 0.35 + glow * 0.42 + mGlow * 0.7);
    float alpha = smoothstep(0.04, 0.75, alphaMask) * 0.88;

    gl_FragColor = vec4(col, alpha);
  }
`;

// Model 4: Kinetic Quantum Sweep
const QUANTUM_FRAGMENT_SHADER = `
  precision mediump float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_mouse_activity;

  mat2 rot2D(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

    mat2 tilt = rot2D(radians(-14.0));
    vec2 p = tilt * uv;

    vec2 pScan = rot2D(radians(38.0)) * uv;

    vec2 m = (u_mouse - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    float mDist = length(uv - m);
    float ripple = sin(mDist * 26.0 - u_time * 5.2) * exp(-mDist * 4.2) * 0.08 * u_mouse_activity;
    p += normalize(uv - m + 0.0001) * ripple;
    float singularity = exp(-mDist * 5.5) * 0.55 * u_mouse_activity;

    float t = u_time * 0.42;

    float wave1 = sin(p.x * 2.2 + t * 1.5) * 0.13
                + sin(p.x * 4.8 - t * 2.2) * 0.04
                + cos(p.x * 1.1 + t * 0.6) * 0.09;
    float d1 = abs(p.y - wave1);
    float core1 = exp(-pow(d1 / 0.015, 2.0));
    float halo1 = exp(-pow(d1 / 0.13, 1.8)) * 0.70;

    float pulse1 = exp(-pow(abs(fract(p.x * 0.32 + t * 0.85) - 0.5) / 0.12, 2.2));

    float wave2 = sin(p.x * 3.2 - t * 1.2) * 0.09 + 0.20;
    float d2 = abs(p.y - wave2);
    float core2 = exp(-pow(d2 / 0.017, 2.0)) * 0.65;
    float halo2 = exp(-pow(d2 / 0.095, 1.8)) * 0.40;

    float wave3 = cos(p.x * 2.7 + t * 0.95) * 0.11 - 0.24;
    float d3 = abs(p.y - wave3);
    float core3 = exp(-pow(d3 / 0.017, 2.0)) * 0.55;
    float halo3 = exp(-pow(d3 / 0.095, 1.8)) * 0.35;

    float sweepPos = mod(pScan.y - t * 0.52, 2.4) - 1.2;
    float scanLaser = exp(-pow(abs(sweepPos) / 0.026, 2.0));
    float scanHalo = exp(-pow(abs(sweepPos) / 0.15, 1.6)) * 0.35;

    float interference = (sin(p.x * 32.0 + t * 1.1) * cos(p.y * 26.0 - t * 0.8)) * 0.5 + 0.5;

    vec3 deepNoir = vec3(0.025, 0.015, 0.055);
    vec3 quantumIndigo = vec3(0.42, 0.24, 0.96);
    vec3 quantumCyan = vec3(0.14, 0.82, 0.98);
    vec3 photonWhite = vec3(0.98, 0.99, 1.0);

    vec3 col = deepNoir;

    col += quantumIndigo * (halo1 + halo2 * 0.75 + halo3 * 0.75) * 0.92;
    col += quantumCyan * (halo1 * 0.55 + pulse1 * 0.75 + interference * halo1 * 0.25);
    col += quantumCyan * (scanLaser * 0.85 + scanHalo * 0.42);

    float totalCore = core1 * (0.85 + pulse1 * 0.6) + core2 + core3 + scanLaser * 0.55;
    col = mix(col, photonWhite, clamp(totalCore, 0.0, 1.0));
    col += mix(quantumCyan, photonWhite, 0.55) * singularity;

    float alpha = smoothstep(0.015, 0.76, (halo1 + halo2 + halo3 + scanHalo) * 0.72 + totalCore * 0.92 + singularity * 0.85) * 0.88;

    gl_FragColor = vec4(col, alpha);
  }
`;

// Model 1: VCT Prismatic Energy
const VCT_FRAGMENT_SHADER = `
  precision mediump float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_mouse_activity;

  mat2 rot2D(float a) {
    float s = sin(a);
    float c = cos(a);
    return mat2(c, -s, s, c);
  }

  float vctFold(vec2 p, float t) {
    float f1 = sin(p.x * 1.6 + t * 0.95) * cos(p.y * 1.1 - t * 0.65) * 0.36;
    float f2 = sin(p.x * 3.2 - t * 1.25) * 0.12;
    return f1 + f2;
  }

  float ribbonBeam(vec2 p, float offset, float t, float freq, float width) {
    float wave = sin((p.x + offset) * freq + t * 0.9) * 0.30
               + cos((p.x - offset) * (freq * 0.5) - t * 0.55) * 0.15;
    float d = abs(p.y - wave);
    return exp(-pow(d / width, 2.2));
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

    mat2 slant = rot2D(radians(66.0));
    vec2 p = slant * uv;

    vec2 m = slant * ((u_mouse - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y));
    float mDist = length(p - m);
    float mousePush = exp(-mDist * 3.8) * 0.22 * u_mouse_activity;
    p += (p - m) * mousePush;

    float t = u_time * 0.32;

    float fold = vctFold(p, t);
    p.y -= fold;

    float chroma = 0.026;
    float rBeam = ribbonBeam(p, -chroma, t, 1.15, 0.14);
    float gBeam = ribbonBeam(p, 0.0, t, 1.15, 0.13);
    float bBeam = ribbonBeam(p, chroma, t, 1.15, 0.15);

    vec2 p2 = rot2D(radians(-28.0)) * uv;
    float ribbon2 = ribbonBeam(p2, 0.0, t * 1.3, 1.5, 0.08) * 0.40;

    vec3 deepNoir = vec3(0.04, 0.02, 0.08);
    vec3 vctViolet = vec3(0.60, 0.26, 0.96);
    vec3 vctMagenta = vec3(0.94, 0.20, 0.62);
    vec3 vctCyanSpark = vec3(0.40, 0.75, 1.0);
    vec3 sparkWhite = vec3(0.98, 0.96, 1.0);

    vec3 col = deepNoir;
    col += vctMagenta * rBeam * 0.85;
    col += vctViolet * gBeam * 0.95;
    col += vctCyanSpark * bBeam * 0.70;
    col += vctViolet * ribbon2;

    float core = min(rBeam, min(gBeam, bBeam));
    col = mix(col, sparkWhite, smoothstep(0.60, 1.15, core));

    float maxBeam = max(max(rBeam, gBeam), bBeam) + ribbon2 * 0.4;
    float alpha = smoothstep(0.02, 0.82, maxBeam) * 0.90;

    gl_FragColor = vec4(col, alpha);
  }
`;

const SHADER_MAP: Partial<Record<BackgroundModel, string>> = {
  topographic: TOPOGRAPHIC_FRAGMENT_SHADER,
  quantum: QUANTUM_FRAGMENT_SHADER,
  vct: VCT_FRAGMENT_SHADER,
};

const MODEL_STYLE_CONFIG: Record<
  BackgroundModel,
  { hoverDotColor: string; glow1: string; glow2: string }
> = {
  "color-bends": {
    hoverDotColor: "rgba(168, 85, 247, 0.95)", // Radiant Electric Purple / Fuchsia
    glow1: "bg-fuchsia-600/10",
    glow2: "bg-indigo-600/15",
  },
  topographic: {
    hoverDotColor: "rgba(45, 212, 191, 0.95)", // Cybernetic Neon Teal / Cyan
    glow1: "bg-teal-500/10",
    glow2: "bg-indigo-600/15",
  },
  quantum: {
    hoverDotColor: "rgba(56, 189, 248, 0.95)", // Quantum Electric Cyan
    glow1: "bg-indigo-600/15",
    glow2: "bg-cyan-500/10",
  },
  vct: {
    hoverDotColor: "rgba(236, 72, 153, 0.90)", // VCT Radiant Magenta
    glow1: "bg-purple-600/15",
    glow2: "bg-pink-600/10",
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. MAIN COMPONENT: ColorBendsBackground
// ─────────────────────────────────────────────────────────────────────────────

export function ColorBendsBackground({
  className = "",
  variant,
}: ColorBendsBackgroundProps) {
  const activeModel: BackgroundModel = variant || ACTIVE_BACKGROUND_MODEL;
  const currentStyle = MODEL_STYLE_CONFIG[activeModel] || MODEL_STYLE_CONFIG.topographic;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const motionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotsCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animId: number = 0;
    let isVisible = true;

    // Mouse tracking with smooth kinetic decay
    const mouse = {
      x: -2000,
      y: -2000,
      targetX: -2000,
      targetY: -2000,
      radius: 180,
      lastMoveTime: 0,
      activity: 0, // 0 = idle/resting, 1 = fully active
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        mouse.targetX = e.clientX - rect.left;
        mouse.targetY = e.clientY - rect.top;
      } else {
        mouse.targetX = e.clientX;
        mouse.targetY = e.clientY;
      }
      mouse.lastMoveTime = performance.now();
    };

    const handleMouseLeave = () => {
      mouse.targetX = -2000;
      mouse.targetY = -2000;
      mouse.lastMoveTime = 0;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    // ─────────────────────────────────────────────────────────────
    // 1. WebGL Kinetic Motion Canvas Setup (Active Model Shader)
    // ─────────────────────────────────────────────────────────────
    const motionCanvas = motionCanvasRef.current;
    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;

    const fsSource = SHADER_MAP[activeModel] || SHADER_MAP.topographic;

    if (motionCanvas && activeModel !== "color-bends" && fsSource) {
      gl = motionCanvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
      if (gl) {
        const createShader = (type: number, src: string) => {
          if (!gl) return null;
          const s = gl.createShader(type);
          if (!s) return null;
          gl.shaderSource(s, src);
          gl.compileShader(s);
          return s;
        };

        const vs = createShader(gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
        const fs = createShader(gl.FRAGMENT_SHADER, fsSource);

        if (vs && fs) {
          program = gl.createProgram();
          if (program) {
            gl.attachShader(program, vs);
            gl.attachShader(program, fs);
            gl.linkProgram(program);

            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW
            );

            const posLoc = gl.getAttribLocation(program, "a_position");
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
          }
        }
      }
    }

    // ─────────────────────────────────────────────────────────────
    // 2. High-Density Visible Dot Grid Offscreen Buffer
    // ─────────────────────────────────────────────────────────────
    const dotsCanvas = dotsCanvasRef.current;
    const ctx = dotsCanvas?.getContext("2d", { alpha: true });

    let offscreenCanvas: HTMLCanvasElement | null = null;
    let offscreenCtx: CanvasRenderingContext2D | null = null;

    const spacing = 36;
    const baseSize = 0.85;

    const buildOffscreenGrid = (w: number, h: number, dpr: number) => {
      offscreenCanvas = document.createElement("canvas");
      offscreenCanvas.width = w * dpr;
      offscreenCanvas.height = h * dpr;
      offscreenCtx = offscreenCanvas.getContext("2d", { alpha: true });
      if (!offscreenCtx) return;

      offscreenCtx.scale(dpr, dpr);
      offscreenCtx.fillStyle = "rgba(255, 255, 255, 0.08)";

      const cols = Math.ceil(w / spacing) + 1;
      const rows = Math.ceil(h / spacing) + 1;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * spacing;
          const y = j * spacing;
          offscreenCtx.beginPath();
          offscreenCtx.arc(x, y, baseSize, 0, Math.PI * 2);
          offscreenCtx.fill();
        }
      }
    };

    const handleResize = () => {
      const w = containerRef.current?.clientWidth || window.innerWidth;
      const h = containerRef.current?.clientHeight || 960;

      const motionDpr = Math.min(window.devicePixelRatio || 1, 1.0);
      if (motionCanvas && gl && activeModel !== "color-bends") {
        motionCanvas.width = Math.min(w * motionDpr, 1440);
        motionCanvas.height = Math.min(h * motionDpr, 960);
        gl.viewport(0, 0, motionCanvas.width, motionCanvas.height);
      }

      const dotsDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (dotsCanvas && ctx) {
        dotsCanvas.width = w * dotsDpr;
        dotsCanvas.height = h * dotsDpr;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dotsDpr, dotsDpr);
      }

      buildOffscreenGrid(w, h, dotsDpr);
    };

    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });

    // Intersection Observer: Pause loop when scrolled offscreen
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        const prefersReducedMotion =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (isVisible && !animId && !prefersReducedMotion) {
          animId = requestAnimationFrame(render);
        }
      },
      { threshold: 0.02 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    const handleVisibilityChange = () => {
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (document.hidden || prefersReducedMotion) {
        if (animId) {
          cancelAnimationFrame(animId);
          animId = 0;
        }
      } else if (isVisible && !animId) {
        animId = requestAnimationFrame(render);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const startTime = performance.now();

    // ─────────────────────────────────────────────────────────────
    // 3. Ultra-Smooth Render Loop
    // ─────────────────────────────────────────────────────────────
    const render = (now: number) => {
      const elapsed = (now - startTime) * 0.001;

      // Mouse kinetic smoothing
      const idleTime = now - mouse.lastMoveTime;
      if (idleTime < 2500) {
        mouse.x += (mouse.targetX - mouse.x) * 0.14;
        mouse.y += (mouse.targetY - mouse.y) * 0.14;
        mouse.activity += (1.0 - mouse.activity) * 0.12;
      } else {
        mouse.activity *= 0.94;
        if (mouse.activity < 0.001) mouse.activity = 0;
      }

      const w = containerRef.current?.clientWidth || window.innerWidth;
      const h = containerRef.current?.clientHeight || 960;

      // ─── 1. WebGL Shader Render (Non Color-Bends models) ───
      if (gl && program && activeModel !== "color-bends") {
        gl.useProgram(program);
        gl.uniform2f(gl.getUniformLocation(program, "u_resolution"), gl.canvas.width, gl.canvas.height);
        gl.uniform1f(gl.getUniformLocation(program, "u_time"), elapsed);

        const motionDpr = Math.min(window.devicePixelRatio || 1, 1.0);
        const normMouseX = mouse.x * motionDpr;
        const normMouseY = (h - mouse.y) * motionDpr;

        gl.uniform2f(
          gl.getUniformLocation(program, "u_mouse"),
          mouse.activity > 0.01 ? normMouseX : -2000,
          mouse.activity > 0.01 ? normMouseY : -2000
        );
        gl.uniform1f(gl.getUniformLocation(program, "u_mouse_activity"), mouse.activity);

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      // ─── 2. Fluid Wave-Distorted Dot Matrix Grid & Interactive Glow ───
      if (ctx && dotsCanvas) {
        ctx.clearRect(0, 0, w, h);

        const cols = Math.ceil(w / spacing) + 1;
        const rows = Math.ceil(h / spacing) + 1;
        const radiusSq = mouse.radius * mouse.radius;
        const tWave = elapsed * 0.72;

        // Pass 1: Base resting & wave-distorted dots (subtle & minimal)
        ctx.beginPath();
        ctx.fillStyle = "rgba(224, 215, 238, 0.08)";

        // Pass 2: Wave crest shimmer highlights
        const crestDots: { x: number; y: number; size: number }[] = [];

        // Pass 3: Cursor hover excitation
        const hoverDots: { x: number; y: number; size: number }[] = [];

        for (let i = 0; i < cols; i++) {
          const baseX = i * spacing;
          const nx = (baseX / w) * 2 - 1;

          for (let j = 0; j < rows; j++) {
            const baseY = j * spacing;
            const ny = (baseY / h) * 2 - 1;

            // Dual harmonic wave field matching top-left and bottom-right Color Bends
            const diagTL = (-nx + ny) * 1.9 + tWave * 0.95;
            const waveTL = Math.sin(diagTL) * Math.cos((nx + ny) * 1.4 - tWave * 0.58);

            const diagBR = (nx - ny) * 1.9 + tWave * 0.90;
            const waveBR = Math.sin(diagBR) * Math.cos((nx + ny) * 1.5 + tWave * 0.52);

            const waveField = (waveTL + waveBR) * 0.5;

            // Noticeable organic fluid displacement (up to 7.5px elastic wave warp)
            const distAngle = waveField * 3.14;
            const distAmp = Math.sin(waveField * 2.4) * 7.5;
            const waveDx = Math.cos(distAngle) * distAmp;
            const waveDy = Math.sin(distAngle) * distAmp;

            let x = baseX + waveDx;
            let y = baseY + waveDy;
            let size = baseSize + Math.abs(waveField) * 0.45;

            // Mouse proximity interaction
            let isHovered = false;
            if (mouse.activity > 0.01 && mouse.x > -500) {
              const dxM = mouse.x - baseX;
              const dyM = mouse.y - baseY;
              const distSqM = dxM * dxM + dyM * dyM;

              if (distSqM < radiusSq) {
                const distM = Math.sqrt(distSqM);
                const hoverFactor = Math.pow(1 - distM / mouse.radius, 1.5) * mouse.activity;

                if (hoverFactor > 0.02) {
                  const angleM = Math.atan2(dyM, dxM);
                  const pushM = hoverFactor * 10;
                  x -= Math.cos(angleM) * pushM;
                  y -= Math.sin(angleM) * pushM;
                  size = baseSize + hoverFactor * 1.3;
                  hoverDots.push({ x, y, size });
                  isHovered = true;
                }
              }
            }

            if (!isHovered) {
              ctx.moveTo(x + size, y);
              ctx.arc(x, y, size, 0, Math.PI * 2);

              // If along active wave crest, mark for chromatic violet/cyan shimmer
              if (Math.abs(waveField) > 0.42) {
                crestDots.push({ x, y, size: size + Math.abs(waveField) * 0.55 });
              }
            }
          }
        }
        ctx.fill();

        // Render crest shimmer dots along the wave flow
        if (crestDots.length > 0) {
          ctx.beginPath();
          ctx.fillStyle = "rgba(192, 132, 252, 0.55)"; // Vibrant electric violet crest shimmer
          for (let k = 0; k < crestDots.length; k++) {
            const dot = crestDots[k];
            ctx.moveTo(dot.x + dot.size, dot.y);
            ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
          }
          ctx.fill();
        }

        // Render hover dots with radiant neon glow
        if (hoverDots.length > 0) {
          ctx.beginPath();
          ctx.fillStyle = currentStyle.hoverDotColor;
          for (let k = 0; k < hoverDots.length; k++) {
            const dot = hoverDots[k];
            ctx.moveTo(dot.x + dot.size, dot.y);
            ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(render);
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer.disconnect();
    };
  }, [activeModel, currentStyle.hoverDotColor]);

  return (
    <div
      ref={containerRef}
      style={{
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.85) 72%, rgba(0,0,0,0) 98%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.85) 72%, rgba(0,0,0,0) 98%)",
      }}
      className={`absolute top-0 inset-x-0 h-[880px] sm:h-[960px] lg:h-[1020px] pointer-events-none z-0 overflow-hidden ${className}`}
    >
      {/* 1. Kinetic Motion Background Layer (Color Bends Three.js Mesh) */}
      {activeModel === "color-bends" ? (
        <ColorBends
          className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
          rotation={90}
          speed={0.25}
          colors={["#6366f1", "#9333ea", "#ec4899", "#06b6d4"]}
          transparent={true}
          scale={1.05}
          frequency={1.1}
          warpStrength={1.25}
          mouseInfluence={1.2}
          parallax={0.6}
          noise={0.12}
          iterations={2}
          intensity={1.5}
          bandWidth={6}
        />
      ) : (
        <canvas
          ref={motionCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
        />
      )}

      {/* 2. Model-Adaptive Soft Ambient Glows */}
      <div
        className={`absolute top-[22%] left-1/4 w-[650px] h-[480px] ${currentStyle.glow2} blur-[160px] rounded-full pointer-events-none transition-colors duration-700`}
      />
      <div
        className={`absolute top-[35%] right-1/4 w-[500px] h-[400px] ${currentStyle.glow1} blur-[150px] rounded-full pointer-events-none transition-colors duration-700`}
      />

      {/* 3. High-Density Visible Resting Dot Matrix Canvas */}
      <canvas
        ref={dotsCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
      />

      {/* 4. Subtle Vignette Depth Mask */}
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#0b0f17]/15 to-[#0b0f17]/80 pointer-events-none dark:block hidden" />
    </div>
  );
}

// Backwards-compatibility aliases
export const InteractiveAuroraBackground = ColorBendsBackground;
export type InteractiveAuroraBackgroundProps = ColorBendsBackgroundProps;

export default ColorBendsBackground;

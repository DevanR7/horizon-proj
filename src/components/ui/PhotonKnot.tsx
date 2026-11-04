'use client';

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
  CSSProperties,
  ReactNode,
} from 'react';
import * as THREE from 'three';
import { cn } from '@/lib/utils';

export type PhotonKnotShape =
  | 'trefoil'
  | 'cinquefoil'
  | 'septafoil'
  | 'star'
  | 'tangle'
  | 'halo';

export interface PhotonKnotProps {
  colors?: [string, string];
  backgroundColor?: string;
  shape?: PhotonKnotShape;
  size?: number;
  offsetX?: number;
  offsetY?: number;
  ribbonWidth?: number;
  loop?: number;
  twists?: number;
  flowSpeed?: number;
  rotationSpeed?: number;
  tilt?: number;
  glow?: number;
  edges?: number;
  folds?: number;
  sheen?: number;
  threads?: number;
  depth?: number;
  parallax?: number;
  interactive?: boolean;
  draggable?: boolean;
  flip?: number;
  bloom?: number;
  grain?: number;
  intro?: boolean;
  paused?: boolean;
  dpr?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface PhotonKnotHandle {
  flip: (at?: number, strength?: number) => void;
  spin: (speed?: number) => void;
  replay: () => void;
}

const KNOT_SHAPES: Record<PhotonKnotShape, [number, number]> = {
  trefoil: [2, 3],
  cinquefoil: [2, 5],
  septafoil: [2, 7],
  star: [3, 5],
  tangle: [3, 4],
  halo: [1, 0],
};

const SHAPE_KEYS = Object.keys(KNOT_SHAPES) as PhotonKnotShape[];

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

const fallbackNum = (val: number | undefined, def: number) =>
  Number.isFinite(val) ? (val as number) : def;

const tempColor = new THREE.Color();
const parseCssColor = (str: string): [number, number, number] | null => {
  const t = str.trim().toLowerCase();
  if (!t || t === 'transparent' || t === 'none' || t === 'auto') return null;
  try {
    tempColor.setStyle(t, THREE.SRGBColorSpace);
  } catch {
    return null;
  }
  return [tempColor.r, tempColor.g, tempColor.b];
};

const toLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

const srgbToOklab = ([r, g, b]: [number, number, number]): [
  number,
  number,
  number
] => {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

const subscribeMotion = (cb: () => void) => {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

const getReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// GLSL Shaders
const RIBBON_VERTEX_SHADER = `
precision highp float;
uniform mat4 modelMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uP;
uniform float uQ;
uniform float uLoop;
uniform float uWidth;
uniform float uTwists;
uniform float uPhase;
uniform float uTime;
uniform float uMotion;
uniform float uReveal;
uniform vec4 uWaves[6];
in vec3 position;
out vec3 vNormal;
out vec3 vTangent;
out vec3 vWorld;
out vec2 vUv;
out float vDepth;
out float vShown;

const float TAU = 6.28318530718;
const float PI = 3.14159265359;

vec3 knot(float t) {
  float rho = 1.0 + uLoop * cos(uQ * t);
  return vec3(rho * cos(uP * t), rho * sin(uP * t), uLoop * sin(uQ * t));
}

vec3 knotTangent(float t) {
  float cq = cos(uQ * t);
  float sq = sin(uQ * t);
  float cp = cos(uP * t);
  float sp = sin(uP * t);
  float rho = 1.0 + uLoop * cq;
  float drho = -uLoop * uQ * sq;
  return vec3(drho * cp - rho * uP * sp, drho * sp + rho * uP * cp, uLoop * uQ * cq);
}

float twistAt(float u) {
  float angle = PI * uTwists * u + uPhase + 0.5 * uMotion * sin(u * TAU * 2.0 + uTime * 0.15);
  for (int i = 0; i < 6; i++) {
    vec4 wave = uWaves[i];
    if (wave.z <= 0.0) continue;
    float travel = wave.y * 0.09;
    float ahead = fract(u - wave.x - travel + 0.5) - 0.5;
    float behind = fract(u - wave.x + travel + 0.5) - 0.5;
    float envelope = wave.z * smoothstep(0.0, 0.35, wave.y) * exp(-wave.y / 2.4);
    angle += PI * envelope * (exp(-ahead * ahead / 0.004) + exp(-behind * behind / 0.004));
  }
  return angle;
}

void main() {
  float u = position.x;
  float v = position.y;
  float t = u * TAU;
  vec3 center = knot(t);
  vec3 tangent = normalize(knotTangent(t));
  vec3 ring = vec3(cos(uP * t) * cos(uQ * t), sin(uP * t) * cos(uQ * t), sin(uQ * t));
  ring = normalize(ring - dot(ring, tangent) * tangent);
  vec3 side = cross(tangent, ring);
  float angle = twistAt(u);
  vec3 across = cos(angle) * ring + sin(angle) * side;
  float closing = smoothstep(0.88, 1.0, uReveal);
  float head = mix(smoothstep(uReveal, uReveal - 0.06, u), 1.0, closing);
  float tail = mix(smoothstep(0.0, 0.06, u), 1.0, closing);
  float drawn = uReveal >= 0.9999 ? 1.0 : head * tail;
  float breath = 1.0 - 0.2 * uMotion + 0.2 * uMotion * sin(u * TAU * 3.0 + uTime * 0.13);
  vec3 point = center + across * v * uWidth * breath * drawn;
  vec4 world = modelMatrix * vec4(point, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * cross(tangent, across));
  vTangent = normalize(mat3(modelMatrix) * tangent);
  vUv = vec2(u, v);
  vShown = uReveal >= 0.9999 ? 1.0 : step(u, uReveal + 0.08 * closing);
  vec4 view = modelViewMatrix * vec4(point, 1.0);
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
`;

const RIBBON_FRAGMENT_SHADER = `
precision highp float;
uniform vec3 cameraPosition;
uniform vec3 uLabA;
uniform vec3 uLabMid;
uniform vec3 uLabB;
uniform vec3 uLightDir;
uniform float uGlow;
uniform float uEdge;
uniform float uFold;
uniform float uSheen;
uniform float uThreads;
uniform float uDepth;
uniform float uFocus;
uniform float uFlow;
in vec3 vNormal;
in vec3 vTangent;
in vec3 vWorld;
in vec2 vUv;
in float vDepth;
in float vShown;
out vec4 fragColor;

const float TAU = 6.28318530718;

vec3 fromLab(vec3 lab) {
  vec3 lms = mat3(1.0, 1.0, 1.0, 0.3963377774, -0.1055613458, -0.0894841775, 0.2158037573, -0.0638541728, -1.291485548) * lab;
  lms = lms * lms * lms;
  return max(mat3(4.0767416621, -1.2684380046, -0.0041960863, -3.3077115913, 2.6097574011, -0.7034186147, 0.2309699292, -0.3413193965, 1.707614701) * lms, 0.0);
}

void main() {
  if (vShown < 0.5) discard;
  vec3 view = normalize(cameraPosition - vWorld);
  vec3 normal = normalize(vNormal);
  float facing = abs(dot(normal, view));
  float offset = vDepth - uFocus;
  float blur = clamp(abs(offset) * 0.35, 0.0, 1.0);
  float back = smoothstep(-0.4, 0.9, offset);
  float thick = min(1.0 / max(facing, 0.012), mix(uFold, 3.0, blur));
  float across = abs(vUv.y);
  float pixel = fwidth(vUv.y);
  float edgeWidth = max(mix(1.4 * pixel, 0.22, blur), 0.0001);
  float rim = exp(-pow((1.0 - across) / edgeWidth, 2.0)) * min(1.0, 2.0 * pixel / edgeWidth + 0.15);
  float body = 1.0 - smoothstep(1.0 - max(edgeWidth * 2.0, 0.03), 1.0, across);
  float along = 0.5 + 0.5 * cos(vUv.x * TAU * 2.0 + uFlow);
  vec3 lab = along < 0.5 ? mix(uLabA, uLabMid, along * 2.0) : mix(uLabMid, uLabB, along * 2.0 - 1.0);
  vec3 tint = fromLab(lab);
  float weave = uThreads * (1.0 - blur) * (1.0 - smoothstep(0.02, 0.05, pixel));
  float threads = mix(1.0, 0.65 + 0.35 * pow(0.5 + 0.5 * cos(vUv.y * 64.0), 4.0), weave);
  vec3 halfway = normalize(uLightDir + view);
  float slope = dot(normalize(vTangent), halfway);
  float sheen = pow(max(1.0 - slope * slope, 0.0), 320.0) * uSheen * body * (0.4 + 0.6 * across);
  vec3 bright = fromLab(vec3(max(lab.x, 0.86), lab.yz * 0.75));
  float layer = body * threads * (0.22 + 0.78 * across * across);
  vec3 color = tint * (layer * thick * uGlow + rim * uEdge * min(thick, 3.0)) + bright * sheen;
  color *= 1.0 - back * uDepth;
  fragColor = vec4(color, 1.0);
}
`;

const QUAD_VERTEX_SHADER = `
in vec3 position;
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const DOWNSAMPLE_SHADER = `
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uThreshold;
in vec2 vUv;
out vec4 fragColor;
vec3 tap(vec2 d) { return texture(uSource, vUv + d * uTexel).rgb; }
void main() {
  vec3 a = tap(vec2(-2.0, 2.0));
  vec3 b = tap(vec2(0.0, 2.0));
  vec3 c = tap(vec2(2.0, 2.0));
  vec3 d = tap(vec2(-2.0, 0.0));
  vec3 e = tap(vec2(0.0, 0.0));
  vec3 f = tap(vec2(2.0, 0.0));
  vec3 g = tap(vec2(-2.0, -2.0));
  vec3 h = tap(vec2(0.0, -2.0));
  vec3 i = tap(vec2(2.0, -2.0));
  vec3 j = tap(vec2(-1.0, 1.0));
  vec3 k = tap(vec2(1.0, 1.0));
  vec3 l = tap(vec2(-1.0, -1.0));
  vec3 m = tap(vec2(1.0, -1.0));
  vec3 color = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  if (uThreshold > 0.0) {
    float peak = max(color.r, max(color.g, color.b));
    float knee = 0.6;
    float soft = clamp(peak - uThreshold + knee, 0.0, 2.0 * knee);
    soft = soft * soft / (4.0 * knee + 0.00001);
    color *= max(soft, peak - uThreshold) / max(peak, 0.00001);
  }
  fragColor = vec4(color, 1.0);
}
`;

const UPSAMPLE_SHADER = `
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 fragColor;
vec3 tap(vec2 d) { return texture(uSource, vUv + d * uTexel).rgb; }
void main() {
  vec3 color = tap(vec2(0.0)) * 4.0
    + (tap(vec2(-1.0, 0.0)) + tap(vec2(1.0, 0.0)) + tap(vec2(0.0, -1.0)) + tap(vec2(0.0, 1.0))) * 2.0
    + tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
  fragColor = vec4(color / 16.0, 1.0);
}
`;

const COMPOSITE_SHADER = `
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec3 uBackground;
uniform float uBloomStrength;
uniform float uGrain;
uniform float uTime;
uniform float uInk;
uniform float uTransparent;
in vec2 vUv;
out vec4 fragColor;

vec3 neutral(vec3 color) {
  const float start = 0.76;
  const float desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < start) return color;
  const float d = 1.0 - start;
  float next = 1.0 - d * d / (peak + d - start);
  color *= next / peak;
  float g = 1.0 - 1.0 / (desaturation * (peak - next) + 1.0);
  return mix(color, vec3(next), g);
}

vec3 encode(vec3 c) {
  c = max(c, 0.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec3 sceneEmission = texture(uScene, vUv).rgb;
  vec3 bloomEmission = texture(uBloom, vUv).rgb;
  vec3 emission = sceneEmission + bloomEmission * uBloomStrength;
  
  float n = hash(gl_FragCoord.xy + fract(uTime * 13.0) * 911.0) - 0.5;
  float dither = (hash(gl_FragCoord.xy * 1.7 + 0.5) - 0.5) / 255.0;

  if (uTransparent > 0.5) {
    // Pure Transparent Mode: 0 background opacity, glowing ribbon and bloom with graceful alpha falloff
    vec3 light = encode(neutral(max(emission, 0.0)));
    float peak = max(light.r, max(light.g, light.b));
    float alpha = smoothstep(0.001, 0.16, peak) * clamp(peak * 1.8, 0.0, 1.0);
    light += (n * uGrain * 0.08 + dither) * alpha;
    fragColor = vec4(clamp(light, 0.0, 1.0), alpha);
    return;
  }

  if (uInk > 0.5) {
    float peak = max(emission.r, max(emission.g, emission.b));
    vec3 hue = emission / max(peak, 0.0001);
    float cover = 1.0 - exp(-peak * 1.6);
    vec3 color = mix(uBackground, encode(hue * 0.62), cover);
    color += (n * uGrain * 0.06 + dither) * smoothstep(0.0, 0.05, cover);
    fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
    return;
  }

  vec3 light = encode(neutral(max(emission, 0.0)));
  vec3 color = 1.0 - (1.0 - uBackground) * (1.0 - light);
  float mask = smoothstep(0.0, 0.04, max(light.r, max(light.g, light.b)));
  color += (n * uGrain * 0.1 + dither) * mask;
  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

export const PhotonKnot = forwardRef<PhotonKnotHandle, PhotonKnotProps>(
  function PhotonKnot(
    {
      colors = ['#0284c7', '#38bdf8'],
      backgroundColor = 'transparent',
      shape = 'trefoil',
      size = 0.72,
      offsetX = 0,
      offsetY = 0,
      ribbonWidth = 0.34,
      loop = 0.42,
      twists = 4,
      flowSpeed = 0.5,
      rotationSpeed = 0.5,
      tilt = 32,
      glow = 1,
      edges = 1,
      folds = 1,
      sheen = 1,
      threads = 0,
      depth = 0.6,
      parallax = 0.5,
      interactive = true,
      draggable = true,
      flip = 1,
      bloom = 0.6,
      grain = 0.25,
      intro = true,
      paused = false,
      dpr = 2,
      children,
      className,
      style,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasWrapRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<any>(null);

    const reducedMotion = useSyncExternalStore(
      subscribeMotion,
      getReducedMotion,
      () => false
    );

    const settings = {
      colors,
      backgroundColor,
      shape,
      size,
      offsetX,
      offsetY,
      ribbonWidth,
      loop,
      twists,
      flowSpeed,
      rotationSpeed,
      tilt,
      glow,
      edges,
      folds,
      sheen,
      threads,
      depth,
      parallax,
      interactive,
      draggable,
      flip,
      bloom,
      grain,
      intro,
      paused,
      dpr,
      reduced: reducedMotion,
    };

    const settingsRef = useRef(settings);
    useEffect(() => {
      settingsRef.current = settings;
      engineRef.current?.sync();
    });

    useEffect(() => {
      const container = containerRef.current;
      const canvasWrap = canvasWrapRef.current;
      if (!container || !canvasWrap) return;

      const doc = container.ownerDocument;
      const win = doc.defaultView ?? window;
      const canvas = doc.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;display:block';

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }

      canvasWrap.appendChild(canvas);
      renderer.autoClear = false;

      const targetType =
        renderer.extensions.has('EXT_color_buffer_float') ||
        renderer.extensions.has('EXT_color_buffer_half_float')
          ? THREE.HalfFloatType
          : THREE.UnsignedByteType;

      const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
      const quadGeom = new THREE.BufferGeometry();
      quadGeom.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)
      );

      const quadScene = new THREE.Scene();
      const quadMesh = new THREE.Mesh(quadGeom);
      quadMesh.frustumCulled = false;
      quadScene.add(quadMesh);

      const waves = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0));
      const ribbonUniforms = {
        uP: { value: 2 },
        uQ: { value: 3 },
        uLoop: { value: 0.42 },
        uWidth: { value: 0.34 },
        uTwists: { value: 4 },
        uPhase: { value: 0 },
        uTime: { value: 0 },
        uMotion: { value: 1 },
        uReveal: { value: 1 },
        uWaves: { value: waves },
        uLabA: { value: new THREE.Vector3() },
        uLabMid: { value: new THREE.Vector3() },
        uLabB: { value: new THREE.Vector3() },
        uLightDir: { value: new THREE.Vector3(-0.5, 0.7, 0.9).normalize() },
        uGlow: { value: 0.07 },
        uEdge: { value: 1.1 },
        uFold: { value: 14 },
        uSheen: { value: 0.15 },
        uThreads: { value: 0 },
        uDepth: { value: 0.6 },
        uFocus: { value: 6 },
        uFlow: { value: 0 },
      };

      const ribbonMaterial = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: RIBBON_VERTEX_SHADER,
        fragmentShader: RIBBON_FRAGMENT_SHADER,
        uniforms: ribbonUniforms,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      let ribbonGeometry = new THREE.BufferGeometry();
      const ribbonMesh = new THREE.Mesh(ribbonGeometry, ribbonMaterial);
      ribbonMesh.frustumCulled = false;

      const scene = new THREE.Scene();
      scene.add(ribbonMesh);

      const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);

      const makeTarget = (samples: number) =>
        new THREE.WebGLRenderTarget(1, 1, {
          type: targetType,
          format: THREE.RGBAFormat,
          depthBuffer: false,
          stencilBuffer: false,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          generateMipmaps: false,
          samples,
        });

      const sceneTarget = makeTarget(4);
      const bloomTargets = Array.from({ length: 6 }, () => makeTarget(0));
      const bgColorVec = new THREE.Vector3(0.04, 0.04, 0.04);

      const makeQuadMaterial = (
        frag: string,
        uniforms: any,
        additive = false
      ) =>
        new THREE.RawShaderMaterial({
          glslVersion: THREE.GLSL3,
          vertexShader: QUAD_VERTEX_SHADER,
          fragmentShader: frag,
          uniforms,
          blending: additive ? THREE.NormalBlending : THREE.NoBlending,
          transparent: additive,
          depthTest: false,
          depthWrite: false,
        });

      const downsampleMat = makeQuadMaterial(DOWNSAMPLE_SHADER, {
        uSource: { value: null },
        uTexel: { value: new THREE.Vector2() },
        uThreshold: { value: 0 },
      });

      const upsampleMat = makeQuadMaterial(
        UPSAMPLE_SHADER,
        {
          uSource: { value: null },
          uTexel: { value: new THREE.Vector2() },
        },
        true
      );

      const compositeMat = makeQuadMaterial(
        COMPOSITE_SHADER,
        {
          uScene: { value: sceneTarget.texture },
          uBloom: { value: bloomTargets[0].texture },
          uBackground: { value: bgColorVec },
          uBloomStrength: { value: 0.1 },
          uGrain: { value: 0.25 },
          uTime: { value: 0 },
          uInk: { value: 0 },
          uTransparent: { value: 1.0 },
        },
        true
      );

      let viewWidth = 0;
      let viewHeight = 0;
      let pixelRatio = 1;
      let dynamicScale = 1;
      let isReady = false;
      let currentShapeKey = '';
      let currentColorKey = '';
      let isLightBg = false;
      let lastColorCheck = -10;
      let simTime = 0;
      let phaseOffset = 0;
      let flowOffset = 0;
      let autoRotation = 0.4;
      let pitchAngle = 0;
      let yawAngle = 0;
      let pitchVelocity = 0;
      let yawVelocity = 0;
      let parallaxPitch = 0;
      let parallaxYaw = 0;
      let targetParallaxPitch = 0;
      let targetParallaxYaw = 0;
      let lightTargetX: number | null = -0.5;
      let lightTargetY = 0.7;
      let lightX = -0.5;
      let lightY = 0.7;
      let introStartTime = -1;
      let introProgress = 1;
      let lastFrameTime = 0;
      let rafId = 0;
      let isVisible = false;
      let isDestroyed = false;
      let isLost = false;
      let pointerSession: any = null;
      const rippleEvents: any[] = [];
      const scratchVec = new THREE.Vector3();

      const updateColors = () => {
        const cur = settingsRef.current;
        const isTransparent =
          !cur.backgroundColor ||
          cur.backgroundColor.trim().toLowerCase() === 'transparent' ||
          cur.backgroundColor.trim().toLowerCase() === 'none' ||
          cur.backgroundColor.trim() === '';

        compositeMat.uniforms.uTransparent.value = isTransparent ? 1.0 : 0.0;

        const parsedBg =
          parseCssColor(cur.backgroundColor) ??
          (() => {
            let el: HTMLElement | null = container.parentElement;
            while (el) {
              const bg = win.getComputedStyle(el).backgroundColor;
              const match = bg.match(/rgba?\(([^)]+)\)/);
              if (match) {
                const parts = match[1]
                  .split(',')
                  .map((v) => Number.parseFloat(v));
                if (parts.length < 4 || parts[3] > 0.05) {
                  return [parts[0] / 255, parts[1] / 255, parts[2] / 255] as [
                    number,
                    number,
                    number
                  ];
                }
              }
              el = el.parentElement;
            }
            return [0.04, 0.04, 0.04] as [number, number, number];
          })();

        const key = [
          parsedBg.join(','),
          cur.colors[0],
          cur.colors[1],
          isTransparent ? 'trans' : 'opaque',
        ].join('|');
        if (key === currentColorKey) return;
        currentColorKey = key;

        isLightBg =
          0.2126 * parsedBg[0] + 0.7152 * parsedBg[1] + 0.0722 * parsedBg[2] >
          0.55;
        bgColorVec.set(parsedBg[0], parsedBg[1], parsedBg[2]);

        const labA = srgbToOklab(
          parseCssColor(cur.colors[0]) ?? [0.76, 0.61, 0.45]
        );
        const labB = srgbToOklab(
          parseCssColor(cur.colors[1]) ?? [0.91, 0.75, 0.58]
        );

        ribbonUniforms.uLabA.value.set(labA[0], labA[1], labA[2]);
        ribbonUniforms.uLabB.value.set(labB[0], labB[1], labB[2]);
        ribbonUniforms.uLabMid.value.set(
          (labA[0] + labB[0]) / 2,
          (labA[1] + labB[1]) / 2,
          (labA[2] + labB[2]) / 2
        );
        compositeMat.uniforms.uInk.value = +isLightBg;
      };

      const getActiveKnotParams = (): [number, number] => {
        const shape = settingsRef.current.shape;
        return KNOT_SHAPES[SHAPE_KEYS.includes(shape) ? shape : 'trefoil'];
      };

      const resizeTargets = () => {
        const w = Math.max(1, Math.round(viewWidth * pixelRatio * dynamicScale));
        const h = Math.max(
          1,
          Math.round(viewHeight * pixelRatio * dynamicScale)
        );
        sceneTarget.setSize(w, h);
        let bw = w;
        let bh = h;
        for (const t of bloomTargets) {
          bw = Math.max(1, Math.round(bw / 2));
          bh = Math.max(1, Math.round(bh / 2));
          t.setSize(bw, bh);
        }
      };

      const checkResize = () => {
        const cur = settingsRef.current;
        const w = Math.round(container.clientWidth);
        const h = Math.round(container.clientHeight);
        if (w < 2 || h < 2) {
          isReady = false;
          return false;
        }
        const pr = Math.min(
          win.devicePixelRatio || 1,
          clamp(fallbackNum(cur.dpr, 2), 0.5, 3)
        );
        if (!isReady || w !== viewWidth || h !== viewHeight || pr !== pixelRatio) {
          isReady = true;
          viewWidth = w;
          viewHeight = h;
          pixelRatio = pr;
          renderer.setPixelRatio(pixelRatio);
          renderer.setSize(viewWidth, viewHeight, false);
          resizeTargets();
          return true;
        }
        return false;
      };

      const updateTransform = () => {
        const cur = settingsRef.current;
        const loopVal = clamp(fallbackNum(cur.loop, 0.42), 0, 0.7);
        const widthVal = clamp(fallbackNum(cur.ribbonWidth, 0.34), 0.02, 0.8);
        const boundingR = 1 + loopVal + widthVal;
        const aspect = viewWidth / Math.max(viewHeight, 1);
        const halfTan = Math.tan((30 * Math.PI) / 360);
        const dist =
          boundingR /
          (clamp(fallbackNum(cur.size, 0.72), 0.2, 3) *
            Math.min(1, aspect) *
            halfTan);

        camera.aspect = aspect;
        camera.position.set(0, 0, dist);
        camera.near = Math.max(0.05, dist - 3 * boundingR);
        camera.far = dist + 3 * boundingR;
        camera.updateProjectionMatrix();

        ribbonMesh.position.set(
          2 * clamp(fallbackNum(cur.offsetX, 0), -1, 1) * dist * halfTan * aspect,
          -(2 * clamp(fallbackNum(cur.offsetY, 0), -1, 1)) * dist * halfTan,
          0
        );

        const tiltRad =
          (clamp(fallbackNum(cur.tilt, 32), -90, 90) * Math.PI) / 180;
        const motionMult = cur.reduced || cur.paused ? 0 : 1;

        ribbonMesh.rotation.set(
          -tiltRad +
            pitchAngle +
            parallaxPitch +
            0.08 * motionMult * Math.sin(0.1 * simTime),
          yawAngle +
            parallaxYaw +
            0.15 * motionMult * Math.sin(0.07 * simTime),
          autoRotation,
          'XYZ'
        );

        ribbonMesh.updateMatrixWorld();
        camera.updateMatrixWorld();
        ribbonUniforms.uFocus.value = dist;

        return { loopVal, widthVal };
      };

      const renderScene = () => {
        if (!isReady) return;
        const cur = settingsRef.current;

        if (performance.now() - lastColorCheck > 1000) {
          lastColorCheck = performance.now();
          updateColors();
        }

        // Geometry re-creation if shape changed
        const [p, q] = getActiveKnotParams();
        const shapeKey = `${p}:${q}`;
        if (shapeKey !== currentShapeKey) {
          currentShapeKey = shapeKey;
          const uSteps = 700 * p + 160 * q + 200;
          const pos = new Float32Array((uSteps + 1) * 75);
          let offset = 0;
          for (let u = 0; u <= uSteps; u++) {
            for (let v = 0; v <= 24; v++) {
              pos[offset++] = u / uSteps;
              pos[offset++] = (v / 24) * 2 - 1;
              pos[offset++] = 0;
            }
          }

          const indices = new Uint32Array(24 * uSteps * 6);
          offset = 0;
          for (let u = 0; u < uSteps; u++) {
            for (let v = 0; v < 24; v++) {
              const a = 25 * u + v;
              const b = a + 25;
              indices[offset++] = a;
              indices[offset++] = b;
              indices[offset++] = a + 1;
              indices[offset++] = a + 1;
              indices[offset++] = b;
              indices[offset++] = b + 1;
            }
          }

          const newGeom = new THREE.BufferGeometry();
          newGeom.setAttribute(
            'position',
            new THREE.BufferAttribute(pos, 3)
          );
          newGeom.setIndex(new THREE.BufferAttribute(indices, 1));

          ribbonGeometry.dispose();
          ribbonGeometry = newGeom;
          ribbonMesh.geometry = newGeom;
        }

        const { loopVal, widthVal } = updateTransform();

        ribbonUniforms.uP.value = p;
        ribbonUniforms.uQ.value = q;
        ribbonUniforms.uLoop.value = loopVal;
        ribbonUniforms.uWidth.value = widthVal;
        ribbonUniforms.uTwists.value = clamp(
          Math.round(fallbackNum(cur.twists, 4)),
          0,
          12
        );
        ribbonUniforms.uPhase.value = phaseOffset;
        ribbonUniforms.uTime.value = simTime;
        ribbonUniforms.uMotion.value = +!cur.reduced;
        ribbonUniforms.uReveal.value = introProgress;
        ribbonUniforms.uFlow.value = flowOffset;
        ribbonUniforms.uGlow.value = 0.07 * clamp(fallbackNum(cur.glow, 1), 0, 4);
        ribbonUniforms.uEdge.value = 1.1 * clamp(fallbackNum(cur.edges, 1), 0, 4);
        ribbonUniforms.uFold.value = 3 + 11 * clamp(fallbackNum(cur.folds, 1), 0, 3);
        ribbonUniforms.uSheen.value =
          0.15 * clamp(fallbackNum(cur.sheen, 1), 0, 4);
        ribbonUniforms.uThreads.value = clamp(fallbackNum(cur.threads, 0), 0, 1);
        ribbonUniforms.uDepth.value = clamp(fallbackNum(cur.depth, 0.6), 0, 1);
        ribbonUniforms.uLightDir.value
          .set(lightX, lightY, 0.9)
          .normalize();

        for (let i = 0; i < 6; i++) {
          const w = rippleEvents[i];
          if (w) {
            waves[i].set(w.at, simTime - w.born, w.strength, 0);
          } else {
            waves[i].set(0, 0, 0, 0);
          }
        }

        compositeMat.uniforms.uGrain.value = clamp(
          fallbackNum(cur.grain, 0.25),
          0,
          1
        );
        compositeMat.uniforms.uTime.value = simTime;

        // Render Ribbon Pass
        renderer.setRenderTarget(sceneTarget);
        renderer.setClearColor(0, 0);
        renderer.clear();
        renderer.render(scene, camera);

        // Bloom Downsample / Upsample Pass
        const bloomStr =
          clamp(fallbackNum(cur.bloom, 0.6), 0, 3) * (isLightBg ? 0.5 : 1);
        if (bloomStr > 0.001) {
          let srcTex = sceneTarget;
          quadMesh.material = downsampleMat;
          for (const target of bloomTargets) {
            downsampleMat.uniforms.uThreshold.value = 0.9 * +(srcTex === sceneTarget);
            downsampleMat.uniforms.uSource.value = srcTex.texture;
            downsampleMat.uniforms.uTexel.value.set(
              1 / srcTex.width,
              1 / srcTex.height
            );
            renderer.setRenderTarget(target);
            renderer.render(quadScene, quadCamera);
            srcTex = target;
          }

          quadMesh.material = upsampleMat;
          for (let i = bloomTargets.length - 1; i > 0; i--) {
            upsampleMat.uniforms.uSource.value = bloomTargets[i].texture;
            upsampleMat.uniforms.uTexel.value.set(
              1 / bloomTargets[i].width,
              1 / bloomTargets[i].height
            );
            renderer.setRenderTarget(bloomTargets[i - 1]);
            renderer.render(quadScene, quadCamera);
          }
        }

        // Composite Pass to Canvas with Clean Alpha Transparency
        compositeMat.uniforms.uBloomStrength.value =
          bloomStr / bloomTargets.length;
        quadMesh.material = compositeMat;
        renderer.setRenderTarget(null);
        renderer.setClearColor(0x000000, 0.0);
        renderer.clear();
        renderer.render(quadScene, quadCamera);
      };

      const spawnRipple = (at: number, strength: number) => {
        if (rippleEvents.length >= 6) {
          let oldest = 0;
          for (let i = 1; i < rippleEvents.length; i++) {
            if (rippleEvents[i].born < rippleEvents[oldest].born) oldest = i;
          }
          if (simTime - rippleEvents[oldest].born < 1.2) return;
          rippleEvents.splice(oldest, 1);
        }
        rippleEvents.push({ at, born: simTime, strength });
      };

      const kickLoop = () => {
        if (isDestroyed || isLost || !isVisible || rafId) return;
        rafId = requestAnimationFrame(animateLoop);
      };

      const animateLoop = (now: number) => {
        rafId = 0;
        if (isDestroyed || isLost) return;
        const cur = settingsRef.current;

        const dt =
          lastFrameTime && now - lastFrameTime < 100
            ? Math.min(Math.max((now - lastFrameTime) / 1000, 0), 0.05)
            : 1 / 60;
        lastFrameTime = now;

        const isMoving = !cur.reduced && !cur.paused;
        if (isMoving) {
          simTime += dt;
          const spd = clamp(fallbackNum(cur.flowSpeed, 0.5), 0, 3);
          phaseOffset += dt * spd * 0.4;
          flowOffset += dt * spd * 0.36;
          autoRotation +=
            dt * clamp(fallbackNum(cur.rotationSpeed, 0.5), -3, 3) * 0.09;

          if (!pointerSession) {
            pitchVelocity += (-2.2 * pitchAngle - 2 * pitchVelocity) * dt;
            yawVelocity += (-2.2 * yawAngle - 2 * yawVelocity) * dt;
            pitchAngle += pitchVelocity * dt;
            yawAngle += yawVelocity * dt;
          }
        }

        if (cur.intro && !cur.reduced) {
          if (introStartTime < 0) introStartTime = now;
          const t = clamp((now - introStartTime) / 1000 / 2.6, 0, 1);
          introProgress =
            t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        } else {
          introProgress = 1;
        }

        const ease = cur.reduced ? 1 : 1 - Math.exp(-dt / 0.5);
        parallaxYaw += (targetParallaxYaw - parallaxYaw) * ease;
        parallaxPitch += (targetParallaxPitch - parallaxPitch) * ease;

        const targetLx =
          lightTargetX ?? -0.5 + 0.3 * Math.sin(0.09 * simTime);
        const targetLy = lightTargetX === null ? 0.7 : lightTargetY;
        const lightEase = cur.reduced ? 1 : 1 - Math.exp(-(2.5 * dt));
        lightX += (targetLx - lightX) * lightEase;
        lightY += (targetLy - lightY) * lightEase;

        for (let i = rippleEvents.length - 1; i >= 0; i--) {
          if (simTime - rippleEvents[i].born > 9) rippleEvents.splice(i, 1);
        }

        renderScene();

        const hasMomentum =
          Math.abs(targetParallaxYaw - parallaxYaw) > 1e-4 ||
          Math.abs(targetParallaxPitch - parallaxPitch) > 1e-4 ||
          Math.abs(targetLx - lightX) + Math.abs(targetLy - lightY) > 5e-4 ||
          Math.abs(pitchAngle) +
            Math.abs(yawAngle) +
            Math.abs(pitchVelocity) +
            Math.abs(yawVelocity) >
            5e-4;

        if ((isMoving || hasMomentum || introProgress < 1 || pointerSession) && !doc.hidden) {
          rafId = requestAnimationFrame(animateLoop);
        } else {
          lastFrameTime = 0;
        }
      };

      // Pointer Interactivity (Global + Local)
      const onPointerDown = (e: PointerEvent) => {
        const cur = settingsRef.current;
        if (
          !e.isPrimary ||
          (e.pointerType === 'mouse' && e.button !== 0) ||
          (!cur.draggable && !cur.interactive)
        )
          return;

        const target = e.target as HTMLElement | null;
        if (
          target?.closest?.(
            'a,button,input,textarea,select,label,summary,[role=button],[contenteditable=true]'
          )
        )
          return;

        pointerSession = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          time: performance.now(),
          moved: false,
        };
        pitchVelocity = 0;
        yawVelocity = 0;
        kickLoop();
      };

      const handlePointerMove = (clientX: number, clientY: number, pointerId?: number) => {
        const cur = settingsRef.current;
        if (pointerSession && (pointerId === undefined || pointerId === pointerSession.id)) {
          const dx = clientX - pointerSession.lastX;
          const dy = clientY - pointerSession.lastY;

          if (
            !pointerSession.moved &&
            Math.hypot(clientX - pointerSession.x, clientY - pointerSession.y) > 6
          ) {
            pointerSession.moved = true;
            if (cur.draggable) {
              try {
                container.setPointerCapture(pointerSession.id);
              } catch {}
              container.style.cursor = 'grabbing';
            }
          }

          if (pointerSession.moved && cur.draggable) {
            const now = performance.now();
            const h = Math.max(container.clientHeight, 1);
            const dyaw = (dx / h) * Math.PI * 1.2;
            const dpitch = (dy / h) * Math.PI * 1.2;
            yawAngle += dyaw;
            pitchAngle = clamp(pitchAngle + dpitch, -1.4, 1.4);
            const dt = Math.max((now - pointerSession.time) / 1000, 0.008);
            yawVelocity = cur.reduced ? 0 : clamp(dyaw / dt, -8, 8);
            pitchVelocity = cur.reduced ? 0 : clamp(dpitch / dt, -8, 8);
            pointerSession.time = now;
          }

          pointerSession.lastX = clientX;
          pointerSession.lastY = clientY;
          kickLoop();
          return;
        }

        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const nx = (clientX - rect.left) / rect.width - 0.5;
        const ny = (clientY - rect.top) / rect.height - 0.5;
        const par = clamp(fallbackNum(cur.parallax, 0.5), 0, 2);

        targetParallaxYaw = 0.44 * nx * par;
        targetParallaxPitch = 0.32 * ny * par;

        if (cur.interactive) {
          lightTargetX = 2.2 * nx;
          lightTargetY = -(2.2 * ny);
        }
        kickLoop();
      };

      const onPointerMove = (e: PointerEvent) => {
        handlePointerMove(e.clientX, e.clientY, e.pointerId);
      };

      const onWindowPointerMove = (e: PointerEvent) => {
        if (pointerSession && e.pointerId === pointerSession.id) {
          handlePointerMove(e.clientX, e.clientY, e.pointerId);
          return;
        }
        if (e.pointerType === 'touch') return;
        handlePointerMove(e.clientX, e.clientY);
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!pointerSession || (e.pointerId && e.pointerId !== pointerSession.id)) return;
        const sess = pointerSession;
        pointerSession = null;
        container.style.cursor = settingsRef.current.draggable ? 'grab' : '';

        if (container.hasPointerCapture(sess.id)) {
          try {
            container.releasePointerCapture(sess.id);
          } catch {}
        }

        if (performance.now() - sess.time > 120) {
          pitchVelocity *= 0.2;
          yawVelocity *= 0.2;
        }

        const cur = settingsRef.current;
        if (!sess.moved && cur.interactive && !cur.reduced && !cur.paused) {
          const rect = container.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const mx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const my = 1 - ((e.clientY - rect.top) / rect.height) * 2;
            const [p, q] = getActiveKnotParams();
            const { loopVal } = updateTransform();
            const aspect = rect.width / rect.height;
            let minDist = Infinity;
            let bestT = 0;

            for (let i = 0; i < 720; i++) {
              const rad = (i / 720) * Math.PI * 2;
              const r = 1 + loopVal * Math.cos(q * rad);
              scratchVec.set(
                r * Math.cos(p * rad),
                r * Math.sin(p * rad),
                loopVal * Math.sin(q * rad)
              );
              scratchVec
                .applyMatrix4(ribbonMesh.matrixWorld)
                .project(camera);
              const dist =
                Math.hypot((scratchVec.x - mx) * aspect, scratchVec.y - my) +
                0.02 * scratchVec.z;
              if (dist < minDist) {
                minDist = dist;
                bestT = i / 720;
              }
            }
            spawnRipple(bestT, clamp(fallbackNum(cur.flip, 1), 0, 2));
          }
        }
        kickLoop();
      };

      const onPointerCancel = (e: PointerEvent) => {
        if (pointerSession && e.pointerId === pointerSession.id) {
          pointerSession = null;
        }
        kickLoop();
      };

      const onPointerLeave = (e: PointerEvent) => {
        if (e.pointerType !== 'touch') {
          targetParallaxYaw = 0;
          targetParallaxPitch = 0;
          lightTargetX = null;
          kickLoop();
        }
      };

      const onVisibility = () => {
        lastFrameTime = 0;
        kickLoop();
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        isLost = true;
        cancelAnimationFrame(rafId);
        rafId = 0;
      };

      const onContextRestored = () => {
        isLost = false;
        currentShapeKey = '';
        currentColorKey = '';
        kickLoop();
      };

      const resizeObserver = new ResizeObserver(() => {
        if (checkResize()) {
          renderScene();
          kickLoop();
        }
      });

      const intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          lastFrameTime = 0;
          kickLoop();
        },
        { rootMargin: '120px' }
      );

      container.addEventListener('pointerdown', onPointerDown);
      container.addEventListener('pointermove', onPointerMove);
      container.addEventListener('pointerup', onPointerUp);
      container.addEventListener('pointercancel', onPointerCancel);
      container.addEventListener('pointerleave', onPointerLeave);
      win.addEventListener('pointermove', onWindowPointerMove);
      win.addEventListener('pointerup', onPointerUp);
      win.addEventListener('pointercancel', onPointerCancel);
      doc.addEventListener('visibilitychange', onVisibility);
      canvas.addEventListener('webglcontextlost', onContextLost);
      canvas.addEventListener('webglcontextrestored', onContextRestored);
      resizeObserver.observe(container);
      intersectionObserver.observe(container);

      if (settingsRef.current.intro && !settingsRef.current.reduced) {
        introProgress = 0;
      }
      checkResize();
      updateColors();

      engineRef.current = {
        sync: () => {
          lastColorCheck = -10;
          checkResize();
          lastFrameTime = 0;
          if (!rafId && isVisible) {
            renderScene();
            kickLoop();
          }
        },
        flip: (at?: number, strength?: number) => {
          const cur = settingsRef.current;
          if (!cur.reduced) {
            spawnRipple(
              at === undefined ? Math.random() : ((at % 1) + 1) % 1,
              clamp(fallbackNum(strength ?? cur.flip, 1), 0, 2)
            );
            kickLoop();
          }
        },
        spin: (speed?: number) => {
          if (!settingsRef.current.reduced) {
            yawVelocity = clamp(fallbackNum(speed ?? 4, 4), -8, 8);
            kickLoop();
          }
        },
        replay: () => {
          if (!settingsRef.current.reduced) {
            introStartTime = -1;
            introProgress = 0;
            lastFrameTime = 0;
            kickLoop();
          }
        },
        destroy: () => {
          isDestroyed = true;
          cancelAnimationFrame(rafId);
          resizeObserver.disconnect();
          intersectionObserver.disconnect();
          container.removeEventListener('pointerdown', onPointerDown);
          container.removeEventListener('pointermove', onPointerMove);
          container.removeEventListener('pointerup', onPointerUp);
          container.removeEventListener('pointercancel', onPointerCancel);
          container.removeEventListener('pointerleave', onPointerLeave);
          win.removeEventListener('pointermove', onWindowPointerMove);
          win.removeEventListener('pointerup', onPointerUp);
          win.removeEventListener('pointercancel', onPointerCancel);
          doc.removeEventListener('visibilitychange', onVisibility);
          canvas.removeEventListener('webglcontextlost', onContextLost);
          canvas.removeEventListener('webglcontextrestored', onContextRestored);

          ribbonGeometry.dispose();
          ribbonMaterial.dispose();
          quadGeom.dispose();
          downsampleMat.dispose();
          upsampleMat.dispose();
          compositeMat.dispose();
          sceneTarget.dispose();
          for (const t of bloomTargets) t.dispose();
          renderer.dispose();
          canvas.remove();
        },
      };

      return () => {
        engineRef.current?.destroy();
        engineRef.current = null;
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        flip: (at, strength) => engineRef.current?.flip(at, strength),
        spin: (speed) => engineRef.current?.spin(speed),
        replay: () => engineRef.current?.replay(),
      }),
      []
    );

    const bg = backgroundColor.trim().toLowerCase();

    return (
      <div
        ref={containerRef}
        className={cn(
          'relative isolate h-full min-h-[320px] w-full overflow-hidden',
          className
        )}
        style={{
          backgroundColor: bg === 'transparent' || bg === '' ? undefined : backgroundColor,
          touchAction: 'pan-y',
          cursor: draggable ? 'grab' : undefined,
          ...style,
        }}
      >
        <div
          ref={canvasWrapRef}
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        />
        {children ? (
          <div style={{ position: 'relative', zIndex: 1, height: '100%' }}>
            {children}
          </div>
        ) : null}
      </div>
    );
  }
);

PhotonKnot.displayName = 'PhotonKnot';

export default PhotonKnot;

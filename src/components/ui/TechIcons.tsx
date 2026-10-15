import React from "react";
import {
  Zap,
  Server,
  Database,
  Layers,
  Cpu,
  ShieldCheck,
  Sparkles,
  Activity,
  Code,
  Terminal,
  Globe,
  Cloud,
  GitBranch,
} from "lucide-react";
import { cn } from "@/lib/utils";

// High-fidelity, optimized inline SVGs for prominent Tech Stacks
export const TECH_SVG_ICONS: Record<string, React.FC<React.SVGProps<SVGSVGElement>>> = {
  Nextjs: (props) => (
    <svg viewBox="0 0 180 180" fill="currentColor" {...props}>
      <mask height="180" id="mask0_next" maskUnits="userSpaceOnUse" width="180" x="0" y="0" style={{ maskType: "alpha" }}>
        <circle cx="90" cy="90" fill="black" r="90" />
      </mask>
      <g mask="url(#mask0_next)">
        <circle cx="90" cy="90" fill="currentColor" r="90" />
        <path d="M149.508 157.52L69.142 54H54V125.97H66.1136V69.3836L139.999 164.845C143.333 162.614 146.509 160.165 149.508 157.52Z" fill="white" />
        <path d="M115 54H127V126H115V54Z" fill="url(#paint0_linear_next)" />
      </g>
      <defs>
        <linearGradient id="paint0_linear_next" x1="121" x2="120.799" y1="54" y2="106.875" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  ),

  React: (props) => (
    <svg viewBox="-11.5 -10.23174 23 20.46348" fill="currentColor" {...props}>
      <circle cx="0" cy="0" r="2.05" fill="#61DAFB" />
      <g stroke="#61DAFB" strokeWidth="1" fill="none">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  ),

  TypeScript: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <rect width="128" height="128" rx="16" fill="#3178C6" />
      <path d="M59.4 46.2v8.9H47.1v45.2H36.3V55.1H24v-8.9h35.4zm23.8 28.5c1.8 1.4 3.7 2.4 5.9 3.2 2.2.7 4.5 1.1 6.9 1.1 2.8 0 5-.5 6.6-1.5 1.6-1 2.4-2.5 2.4-4.4 0-1.2-.3-2.3-.9-3.2-.6-.9-1.5-1.7-2.6-2.4-1.2-.7-2.9-1.5-5.2-2.3-3.4-1.2-6.1-2.4-8.3-3.6-2.1-1.2-3.8-2.7-5-4.4-1.2-1.7-1.8-3.9-1.8-6.5 0-2.8.8-5.3 2.3-7.5 1.5-2.2 3.7-3.9 6.5-5.1 2.8-1.2 6.2-1.8 10.2-1.8 3.7 0 7.2.7 10.4 2.1 3.2 1.4 5.9 3.3 8.1 5.9l-6.8 6.4c-3.1-3.5-7-5.3-11.7-5.3-2.6 0-4.7.5-6.1 1.4-1.5 1-2.2 2.3-2.2 4 0 1.2.3 2.1.9 2.9.6.8 1.4 1.5 2.5 2.2 1.1.7 2.8 1.5 5 2.3 3.5 1.3 6.3 2.5 8.4 3.7 2.1 1.2 3.8 2.7 4.9 4.4s1.8 3.9 1.8 6.5c0 3-.8 5.6-2.4 7.9-1.6 2.3-3.9 4.1-6.9 5.3s-6.6 1.9-10.8 1.9c-4.4 0-8.5-.8-12.2-2.5-3.7-1.7-6.8-4-9.2-7.1l7.3-6.1z" fill="#FFF" />
    </svg>
  ),

  JavaScript: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <rect width="128" height="128" rx="16" fill="#F7DF1E" />
      <path d="M68.7 85.8c1.7 2.8 4 4.9 7.4 4.9 3.8 0 6.2-1.9 6.2-7.2V46.6h12.9v36.8c0 11.8-6.9 17.2-16.7 17.2-7.9 0-12.7-4.1-15.1-8.9l5.3-5.9zm-28.9.8c2.1 3.3 5 5.7 10.1 5.7 4.7 0 7.8-2.3 7.8-5.8 0-4.1-3.4-5.6-9.1-8-7.7-3.3-12.9-7.4-12.9-15.8 0-7.9 6.1-13.9 15.6-13.9 6.8 0 11.7 2.4 15.2 8.4l-7.7 4.9c-1.8-3.1-3.8-4.3-7.5-4.3-3.6 0-5.7 2.2-5.7 5.1 0 3.5 2.2 4.9 7.4 7.2 9 3.9 14.8 7.7 14.8 16.8 0 9.7-7.7 14.9-18.1 14.9-10.2 0-16.3-4.9-19.1-10.9l7.2-9.3z" fill="#000" />
    </svg>
  ),

  Nodejs: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M64 4.4L11.7 34.6v60.5L64 125.3l52.3-30.2V34.6L64 4.4zm35.2 81.3L64 106.1l-35.2-20.4V45.2L64 24.8l35.2 20.4v40.5z" fill="#5FA04E" />
      <path d="M64 40.5L44.8 51.6v22.2L64 84.9l19.2-11.1V51.6L64 40.5zm7.3 28.5L64 73.2l-7.3-4.2V58.4L64 54.2l7.3 4.2v10.6z" fill="#5FA04E" />
    </svg>
  ),

  Laravel: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M125.6 33.7L97.2 25.5c-1-.3-2 .3-2.3 1.3l-5.6 19.3-15.8-9.1c-.9-.5-2.1-.2-2.6.7L42.2 84.9 16.3 70c-.9-.5-2.1-.2-2.6.7L.4 93.1c-.5.9-.2 2.1.7 2.6l31.2 18c1 .6 2.3.2 2.8-.7l13.6-23.5 15.8 9.1c.9.5 2.1.2 2.6-.7l32.9-57 23.3 6.7c1 .3 2-.3 2.3-1.3l4.3-14.7c.3-.9-.3-1.9-1.3-2.2z" fill="#FF2D20" />
    </svg>
  ),

  Python: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M63.7 2.1c-15.9 0-25.9 7-25.9 16.3v12h26.3v3.8H26.3c-9.3 0-17.5 5.6-20.1 16.3-3 12.3-3.1 20 0 32.6 2.3 9.4 7.8 16.3 17.1 16.3h9.8v-14.4c0-10.4 8.9-19.5 19.5-19.5h26.2c8.6 0 15.6-7.2 15.6-15.8v-25c0-8.8-7.2-16.1-15.6-16.1h-25.1zM50.4 12.6c3.4 0 6.1 2.7 6.1 6.1s-2.7 6.1-6.1 6.1-6.1-2.7-6.1-6.1 2.7-6.1 6.1-6.1z" fill="#3776AB" />
      <path d="M64.3 125.9c15.9 0 25.9-7 25.9-16.3v-12H63.9v-3.8h37.8c9.3 0 17.5-5.6 20.1-16.3 3-12.3 3.1-20 0-32.6-2.3-9.4-7.8-16.3-17.1-16.3h-9.8v14.4c0 10.4-8.9 19.5-19.5 19.5H39.2c-8.6 0-15.6 7.2-15.6 15.8v25c0 8.8 7.2 16.1 15.6 16.1h25.1zm13.3-10.5c-3.4 0-6.1-2.7-6.1-6.1s2.7-6.1 6.1-6.1 6.1 2.7 6.1 6.1-2.7 6.1-6.1 6.1z" fill="#FFD43B" />
    </svg>
  ),

  Golang: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M36.1 48.7c-5.5 0-9.8 1.9-12.9 5.8-3.1 3.8-4.7 9.1-4.7 15.7 0 6.5 1.5 11.6 4.6 15.4 3.1 3.8 7.4 5.7 13 5.7 4.1 0 7.6-1.1 10.4-3.4 2.8-2.3 4.6-5.4 5.3-9.4H36.3v-7.9h26.4c.2 1.6.3 3.1.3 4.5 0 6.8-2.2 12.5-6.6 17.1-4.4 4.6-10.8 6.9-19.2 6.9-8.4 0-15.2-2.7-20.3-8.2C11.8 85.3 9.2 78 9.2 69.1c0-8.9 2.6-16.1 7.8-21.6 5.2-5.5 12-8.3 20.4-8.3 7.8 0 14.2 2.3 19 6.8l-5.6 6.3c-3.9-3.4-8.8-5.1-14.7-5.1v1.5zm55.8 49.8c-8.4 0-15.1-2.7-20.2-8.2-5.1-5.5-7.6-12.7-7.6-21.7 0-9 2.6-16.3 7.7-21.8 5.1-5.5 11.9-8.3 20.3-8.3 8.4 0 15.2 2.8 20.3 8.3 5.1 5.5 7.7 12.8 7.7 21.8 0 9-2.6 16.2-7.7 21.7-5.1 5.5-11.9 8.2-20.5 8.2zm0-8.2c5.6 0 9.9-1.9 13-5.7 3.1-3.8 4.6-9 4.6-15.5 0-6.6-1.5-11.8-4.6-15.6-3.1-3.8-7.4-5.8-13-5.8s-9.9 1.9-13 5.8c-3.1 3.8-4.6 9-4.6 15.6 0 6.5 1.5 11.7 4.6 15.5 3.1 3.8 7.5 5.7 13 5.7z" fill="#00ADD8" />
    </svg>
  ),

  Docker: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M125.8 56.4c-1.3-.9-5.1-2.7-11.8-2.1-1.2-5.3-4.7-9.8-9.6-12.8l-3.3-2.1-2.1 3.3c-2.4 3.7-3.7 8-3.9 12.5-2.6-.9-7.2-1.9-12.3-1.6-1.3-8.1-7.8-14.4-15.6-15.6l-3.9-.6-.6 3.9c-.8 5.2.7 10.5 4.1 14.5H2.1c-1.2 0-2.1 1-2.1 2.1 0 13.9 4.7 27.5 13.4 38.3 11 13.7 27.1 21.6 44.5 21.6 37.9 0 68.8-30.8 69.2-68.7.6-3.8-.4-6.8-1.3-8.8zM24.8 33.3H12.5v12.3h12.3V33.3zm16.5 0H29v12.3h12.3V33.3zm16.5 0H45.5v12.3h12.3V33.3zm0-16.5H45.5v12.3h12.3V16.8zm16.5 16.5H62v12.3h12.3V33.3zm0-16.5H62v12.3h12.3V16.8zm16.5 16.5H78.5v12.3h12.3V33.3z" fill="#2496ED" />
    </svg>
  ),

  Kubernetes: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M64 4.5l-51.5 29.8v59.4L64 123.5l51.5-29.8V34.3L64 4.5zm0 14.2l39.2 22.6v45.4L64 109.3 24.8 86.7V41.3L64 18.7zm0 18.5a26.8 26.8 0 1 0 0 53.6 26.8 26.8 0 0 0 0-53.6zm0 8.9c9.9 0 17.9 8 17.9 17.9s-8 17.9-17.9 17.9-17.9-8-17.9-17.9 8-17.9 17.9-17.9z" fill="#326CE5" />
    </svg>
  ),

  PostgreSQL: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M64 2.8C29.6 2.8 1.6 29.8 1.6 63.1c0 23.3 13.9 43.5 34.3 53.3-.4-3.3-.5-7.3-.2-10.7.3-3.9 1.1-7.8 2.2-11.5-2.8-3.4-4.5-7.9-4.5-12.8 0-11 8.9-19.9 19.9-19.9s19.9 8.9 19.9 19.9c0 4.9-1.8 9.4-4.7 12.8 1.1 3.6 1.9 7.4 2.2 11.2.3 3.5.2 7.7-.2 11.2 20.9-9.6 35.3-30.1 35.3-53.5 0-33.3-27.7-60.3-61.8-60.3z" fill="#4169E1" />
    </svg>
  ),

  Redis: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M117.8 45.4L65.4 21.6c-.9-.4-1.9-.4-2.8 0L10.2 45.4c-1.5.7-2.2 2.3-1.6 3.8.3.8 1 1.4 1.8 1.7l52.4 23.8c.9.4 1.9.4 2.8 0L118 50.9c1.5-.7 2.2-2.3 1.6-3.8-.4-.8-1-1.4-1.8-1.7zm-53.8 23L17.2 47.1l46.8-21.3 46.8 21.3-46.8 21.3z" fill="#DC382D" />
      <path d="M10.2 64.6l52.4 23.8c.9.4 1.9.4 2.8 0L117.8 64.6c1.5-.7 2.2-2.3 1.6-3.8-.3-.8-1-1.4-1.8-1.7l-7.7-3.5-44.5 20.2c-1 .5-2.2.5-3.2 0L17.7 55.6l-7.5 3.4c-1.5.7-2.2 2.3-1.6 3.8.3.9 1 1.5 1.6 1.8z" fill="#A82820" />
      <path d="M10.2 83.8l52.4 23.8c.9.4 1.9.4 2.8 0L117.8 83.8c1.5-.7 2.2-2.3 1.6-3.8-.3-.8-1-1.4-1.8-1.7l-7.7-3.5-44.5 20.2c-1 .5-2.2.5-3.2 0L17.7 74.8l-7.5 3.4c-1.5.7-2.2 2.3-1.6 3.8.3.9 1 1.5 1.6 1.8z" fill="#7A1C16" />
    </svg>
  ),

  TailwindCSS: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M64 25.6c-25.6 0-41.6 12.8-48 38.4 9.6-12.8 20.8-17.6 33.6-14.4 7.3 1.8 12.5 7.1 18.3 13 9.4 9.6 20.3 20.6 44.1 20.6 25.6 0 41.6-12.8 48-38.4-9.6 12.8-20.8 17.6-33.6 14.4-7.3-1.8-12.5-7.1-18.3-13-9.4-9.6-20.3-20.6-44.1-20.6zm-48 38.4C-9.6 64-25.6 76.8-32 102.4c9.6-12.8 20.8-17.6 33.6-14.4 7.3 1.8 12.5 7.1 18.3 13 9.4 9.6 20.3 20.6 44.1 20.6 25.6 0 41.6-12.8 48-38.4-9.6 12.8-20.8 17.6-33.6 14.4-7.3-1.8-12.5-7.1-18.3-13-9.4-9.6-20.3-20.6-44.1-20.6z" transform="translate(32, 0) scale(0.65)" fill="#06B6D4" />
    </svg>
  ),

  Vuejs: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M78.8 10.4L64 36 49.2 10.4H0l64 110.9L128 10.4H78.8z" fill="#41B883" />
      <path d="M78.8 10.4L64 36 49.2 10.4H25.6L64 76.8l38.4-66.4H78.8z" fill="#34495E" />
    </svg>
  ),

  GraphQL: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M12.2 38.8l51.8-30 51.8 30v59.9l-51.8 30-51.8-30V38.8z" fill="none" stroke="#E10098" strokeWidth="8" />
      <circle cx="12.2" cy="38.8" r="10" fill="#E10098" />
      <circle cx="64" cy="8.8" r="10" fill="#E10098" />
      <circle cx="115.8" cy="38.8" r="10" fill="#E10098" />
      <circle cx="115.8" cy="98.7" r="10" fill="#E10098" />
      <circle cx="64" cy="128.7" r="10" fill="#E10098" />
      <circle cx="12.2" cy="98.7" r="10" fill="#E10098" />
      <path d="M64 8.8L115.8 98.7M12.2 38.8h103.6M64 8.8L12.2 98.7M12.2 98.7h103.6" stroke="#E10098" strokeWidth="6" />
    </svg>
  ),

  AWS: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M42.2 67.8c-7.9 1.4-13.8 4.2-13.8 8.8 0 5.4 6.8 8.6 15.6 8.6 11.2 0 17.5-4.4 17.5-10.9V55.8c0-12.7-8.1-18.7-22.6-18.7-13.4 0-23.7 5.1-25.2 13.9l12.4 2.8c.8-5.3 5.4-8 12.3-8 7.3 0 11.3 3.1 11.3 9v3.4c-2.4-.2-5.4-.4-7.5-.4zm1.8 8.8c0-4.1 3.5-6.6 8.9-7.5v6.5c-3.1 1-6.1 1.7-8.9 1zM97.1 38.7l-9.9 31.8-9.7-31.8H65.8l15.9 44.9h10.9l16.1-44.9H97.1zm-70 54.3c33.3 18.7 72.8 10 93.3-7.5l-4.2-3.3c-18.2 15.2-52.9 22.9-82.6 6.7l-6.5 4.1z" fill="#FF9900" />
    </svg>
  ),

  Git: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M125.1 57.6L70.4 2.9c-3.9-3.9-10.2-3.9-14.1 0L42.5 16.7l17.9 17.9c4.2-1.4 9.1-.5 12.5 2.9 3.4 3.4 4.3 8.3 2.9 12.5l17.2 17.2c4.2-1.4 9.1-.5 12.5 2.9 4.8 4.8 4.8 12.5 0 17.3s-12.5 4.8-17.3 0c-3.6-3.6-4.4-8.8-2.6-13.2L68 56.4v33c1.7 1 3.2 2.4 4.3 4.2 3.6 5.8 1.9 13.5-3.9 17.1s-13.5 1.9-17.1-3.9c-3.6-5.8-1.9-13.5 3.9-17.1 2.2-1.4 4.8-2 7.3-1.9V54.4c-2.5.1-5.1-.6-7.3-1.9-4.2-2.6-6.6-7.1-6.4-11.9L30.9 22.7 2.9 50.7c-3.9 3.9-3.9 10.2 0 14.1l54.7 54.7c3.9 3.9 10.2 3.9 14.1 0l53.4-53.4c3.9-3.9 3.9-10.2 0-14.1z" fill="#F05032" />
    </svg>
  ),

  Supabase: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M68.8 125.2c-2.3 2.8-6.8 1.2-6.8-2.4V72.1h53.9c4.5 0 7 5.1 4.2 8.6L68.8 125.2z" fill="#3ECF8E" />
      <path d="M59.2 2.8c2.3-2.8 6.8-1.2 6.8 2.4v50.7H12.1c-4.5 0-7-5.1-4.2-8.6L59.2 2.8z" fill="#3ECF8E" opacity="0.8" />
    </svg>
  ),

  Prisma: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M109.8 95.3L69.6 15.1c-2.1-4.1-7.9-4.3-10.3-.3L17.7 89.2c-2.5 4.3.4 9.7 5.3 10.1l76.6 6.3c5.3.4 9.6-3.8 10.2-9.1v-1.2zm-46-64.8l29.7 59.2-46.7-3.9 17-55.3z" fill="#2D3748" />
      <path d="M63.8 30.5L46.8 85.8l-18.7 3.5 35.7-58.8z" fill="#5A67D8" />
    </svg>
  ),

  Linux: (props) => (
    <svg viewBox="0 0 128 128" fill="currentColor" {...props}>
      <path d="M64 4c-19.8 0-35.8 16-35.8 35.8v22.8c0 24.3 10.3 46.2 26.6 57.8-8.2 2.2-14.7 6.4-18.4 12.1-4.1 6.3-3.6 13.5.8 16.5 4.5 3 12.4 1.1 19.3-3.9 8.2 3.8 17.7 6 27.5 6s19.3-2.2 27.5-6c6.9 5 14.8 6.9 19.3 3.9 4.4-3 4.9-10.2.8-16.5-3.7-5.7-10.2-9.9-18.4-12.1 16.3-11.6 26.6-33.5 26.6-57.8V39.8C99.8 20 83.8 4 64 4z" fill="#FCC624" />
      <circle cx="51" cy="40" r="5" fill="#000" />
      <circle cx="77" cy="40" r="5" fill="#000" />
      <path d="M57 52c0 3.9 3.1 7 7 7s7-3.1 7-7H57z" fill="#E65100" />
    </svg>
  ),
};

// Generic lucide fallbacks
const GENERIC_LUCIDE_ICONS: Record<string, React.FC<any>> = {
  Zap,
  Server,
  Database,
  Layers,
  Cpu,
  ShieldCheck,
  Sparkles,
  Activity,
  Code,
  Terminal,
  Globe,
  Cloud,
  GitBranch,
};

// Available icon options for selection dropdown in Admin
export const TECH_ICON_SELECT_OPTIONS = [
  // Major Brand Tech Stacks
  { value: "Nextjs", label: "Next.js (Framework)" },
  { value: "React", label: "React (UI Library)" },
  { value: "TypeScript", label: "TypeScript (Language)" },
  { value: "JavaScript", label: "JavaScript (Language)" },
  { value: "Nodejs", label: "Node.js (Runtime)" },
  { value: "Laravel", label: "Laravel (PHP Framework)" },
  { value: "Python", label: "Python (Language & AI)" },
  { value: "Golang", label: "Go / Golang (Language)" },
  { value: "Docker", label: "Docker (Containers)" },
  { value: "Kubernetes", label: "Kubernetes (Orchestration)" },
  { value: "PostgreSQL", label: "PostgreSQL (Database)" },
  { value: "Redis", label: "Redis (In-Memory Cache)" },
  { value: "TailwindCSS", label: "Tailwind CSS (Styling)" },
  { value: "Vuejs", label: "Vue.js (Frontend Framework)" },
  { value: "GraphQL", label: "GraphQL (API Query)" },
  { value: "AWS", label: "Amazon Web Services (Cloud)" },
  { value: "Git", label: "Git (Version Control)" },
  { value: "Supabase", label: "Supabase (Backend Platform)" },
  { value: "Prisma", label: "Prisma (ORM & Database)" },
  { value: "Linux", label: "Linux (OS / Kernel)" },

  // Generic / Architecture Icons
  { value: "Server", label: "Server / Backend Engine" },
  { value: "Database", label: "Database / Storage SQL" },
  { value: "Cloud", label: "Cloud Architecture" },
  { value: "Terminal", label: "Terminal / CLI" },
  { value: "Code", label: "Code / Software Engineering" },
  { value: "Cpu", label: "CPU / Systems Core" },
  { value: "Layers", label: "Layers / Full-Stack Architecture" },
  { value: "ShieldCheck", label: "Security & Authentication" },
  { value: "Activity", label: "Telemetry & Monitoring" },
  { value: "Zap", label: "Zap / High Velocity" },
  { value: "Sparkles", label: "Sparkles / AI & Creative" },
];

export interface TechIconProps {
  name?: string | null;
  imageUrl?: string | null;
  className?: string;
  fallbackIcon?: string;
}

/**
 * Universal Tech Icon Renderer:
 * 1. If imageUrl is provided (custom uploaded logo) -> renders <img>
 * 2. If name matches known tech stack SVG -> renders crisp brand SVG
 * 3. If name matches Lucide icon -> renders Lucide icon
 * 4. Otherwise renders fallback icon
 */
export function TechIcon({
  name,
  imageUrl,
  className = "w-4 h-4",
  fallbackIcon = "Code",
}: TechIconProps) {
  // 1. Custom Image / Uploaded Logo
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name || "Tech Logo"}
        className={cn("object-contain shrink-0", className)}
        onError={(e) => {
          // If image fails to load, hide or fallback
          e.currentTarget.style.display = "none";
        }}
      />
    );
  }

  // 2. Normalizing icon key
  const key = (name || "").trim();

  // Try exact match or case-insensitive match on Tech Brand SVGs
  if (TECH_SVG_ICONS[key]) {
    const SvgComp = TECH_SVG_ICONS[key];
    return <SvgComp className={cn("shrink-0", className)} />;
  }

  const normalizedKey = Object.keys(TECH_SVG_ICONS).find(
    (k) => k.toLowerCase() === key.toLowerCase()
  );
  if (normalizedKey && TECH_SVG_ICONS[normalizedKey]) {
    const SvgComp = TECH_SVG_ICONS[normalizedKey];
    return <SvgComp className={cn("shrink-0", className)} />;
  }

  // Also match common aliases:
  const lower = key.toLowerCase();
  if (lower.includes("next")) return <TECH_SVG_ICONS.Nextjs className={cn("shrink-0", className)} />;
  if (lower.includes("react")) return <TECH_SVG_ICONS.React className={cn("shrink-0", className)} />;
  if (lower.includes("typescript") || lower === "ts") return <TECH_SVG_ICONS.TypeScript className={cn("shrink-0", className)} />;
  if (lower.includes("javascript") || lower === "js") return <TECH_SVG_ICONS.JavaScript className={cn("shrink-0", className)} />;
  if (lower.includes("node")) return <TECH_SVG_ICONS.Nodejs className={cn("shrink-0", className)} />;
  if (lower.includes("laravel")) return <TECH_SVG_ICONS.Laravel className={cn("shrink-0", className)} />;
  if (lower.includes("python")) return <TECH_SVG_ICONS.Python className={cn("shrink-0", className)} />;
  if (lower.includes("go") || lower.includes("golang")) return <TECH_SVG_ICONS.Golang className={cn("shrink-0", className)} />;
  if (lower.includes("docker")) return <TECH_SVG_ICONS.Docker className={cn("shrink-0", className)} />;
  if (lower.includes("k8s") || lower.includes("kubernetes")) return <TECH_SVG_ICONS.Kubernetes className={cn("shrink-0", className)} />;
  if (lower.includes("postgres") || lower.includes("psql")) return <TECH_SVG_ICONS.PostgreSQL className={cn("shrink-0", className)} />;
  if (lower.includes("redis")) return <TECH_SVG_ICONS.Redis className={cn("shrink-0", className)} />;
  if (lower.includes("tailwind")) return <TECH_SVG_ICONS.TailwindCSS className={cn("shrink-0", className)} />;
  if (lower.includes("vue")) return <TECH_SVG_ICONS.Vuejs className={cn("shrink-0", className)} />;
  if (lower.includes("graphql")) return <TECH_SVG_ICONS.GraphQL className={cn("shrink-0", className)} />;
  if (lower.includes("aws")) return <TECH_SVG_ICONS.AWS className={cn("shrink-0", className)} />;
  if (lower.includes("git")) return <TECH_SVG_ICONS.Git className={cn("shrink-0", className)} />;
  if (lower.includes("supabase")) return <TECH_SVG_ICONS.Supabase className={cn("shrink-0", className)} />;
  if (lower.includes("prisma")) return <TECH_SVG_ICONS.Prisma className={cn("shrink-0", className)} />;
  if (lower.includes("linux")) return <TECH_SVG_ICONS.Linux className={cn("shrink-0", className)} />;

  // 3. Generic Lucide Icons
  const LucideComp = GENERIC_LUCIDE_ICONS[key] || GENERIC_LUCIDE_ICONS[fallbackIcon] || Code;
  return <LucideComp className={cn("shrink-0", className)} />;
}

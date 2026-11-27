"use client";

import React from "react";
import {
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Database,
  Server,
  Activity,
  Code,
  Sparkles,
  Lock,
  Globe,
  Terminal,
  Search,
  FileText,
  Workflow,
  Milestone,
  Box,
  Network,
  Binary,
  GitBranch,
  CheckCircle2,
  Rocket,
  Compass,
  Shield,
  LucideIcon,
} from "lucide-react";
import { SelectOption } from "@/components/ui";

export const ICON_MAP: Record<string, LucideIcon> = {
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Database,
  Server,
  Activity,
  Code,
  Sparkles,
  Lock,
  Globe,
  Terminal,
  Search,
  FileText,
  Workflow,
  Milestone,
  Box,
  Network,
  Binary,
  GitBranch,
  CheckCircle2,
  Rocket,
  Compass,
  Shield,
};

export function renderPillarOrStepIcon(
  iconName: string | null | undefined,
  className = "w-5 h-5",
  fallbackIcon: LucideIcon = Cpu
) {
  const IconComponent = (iconName && ICON_MAP[iconName]) || fallbackIcon;
  return <IconComponent className={className} />;
}

export const pillarIconOptions: SelectOption[] = [
  { value: "Cpu", label: "Cpu (State Engines / Processor)", icon: <Cpu className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" /> },
  { value: "Layers", label: "Layers (Observability / Infrastructure)", icon: <Layers className="w-3.5 h-3.5 text-sky-500" /> },
  { value: "ShieldCheck", label: "ShieldCheck (Zero-Trust / Security)", icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> },
  { value: "Zap", label: "Zap (High-Throughput / Streaming)", icon: <Zap className="w-3.5 h-3.5 text-amber-500" /> },
  { value: "Database", label: "Database (Storage / Data Engines)", icon: <Database className="w-3.5 h-3.5 text-blue-500" /> },
  { value: "Server", label: "Server (Cloud / Topology)", icon: <Server className="w-3.5 h-3.5 text-indigo-500" /> },
  { value: "Activity", label: "Activity (Telemetry / Monitoring)", icon: <Activity className="w-3.5 h-3.5 text-rose-500" /> },
  { value: "Code", label: "Code (Engineering / Development)", icon: <Code className="w-3.5 h-3.5 text-teal-500" /> },
  { value: "Rocket", label: "Rocket (Production Rollout & Launch)", icon: <Rocket className="w-3.5 h-3.5 text-rose-500" /> },
  { value: "Sparkles", label: "Sparkles (Innovation / Design)", icon: <Sparkles className="w-3.5 h-3.5 text-yellow-500" /> },
  { value: "Lock", label: "Lock (Data Encryption & Protection)", icon: <Lock className="w-3.5 h-3.5 text-red-500" /> },
  { value: "Globe", label: "Globe (Global CDN & Edge Delivery)", icon: <Globe className="w-3.5 h-3.5 text-cyan-500" /> },
  { value: "Terminal", label: "Terminal (CLI & Developer Automation)", icon: <Terminal className="w-3.5 h-3.5 text-lime-500" /> },
];

export const stepIconOptions: SelectOption[] = [
  { value: "Search", label: "Search (Scoping / Invariant Proof)", icon: <Search className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" /> },
  { value: "Compass", label: "Compass (System Architecture & Discovery)", icon: <Compass className="w-3.5 h-3.5 text-indigo-500" /> },
  { value: "Code", label: "Code (Core Backend & API Contracts)", icon: <Code className="w-3.5 h-3.5 text-teal-500" /> },
  { value: "Layers", label: "Layers (Multi-Tier UI & Architecture)", icon: <Layers className="w-3.5 h-3.5 text-sky-500" /> },
  { value: "Zap", label: "Zap (Testing & Performance Tuning)", icon: <Zap className="w-3.5 h-3.5 text-amber-500" /> },
  { value: "ShieldCheck", label: "ShieldCheck (Security & Validation)", icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> },
  { value: "Rocket", label: "Rocket (Cloud Deployment & Launch)", icon: <Rocket className="w-3.5 h-3.5 text-rose-500" /> },
  { value: "Activity", label: "Activity (Telemetry & Live Monitoring)", icon: <Activity className="w-3.5 h-3.5 text-rose-500" /> },
  { value: "Workflow", label: "Workflow (Lifecycle Pipeline)", icon: <Workflow className="w-3.5 h-3.5 text-blue-500" /> },
  { value: "Cpu", label: "Cpu (Core Processing & Logic)", icon: <Cpu className="w-3.5 h-3.5 text-[#800020] dark:text-[#ffb2b6]" /> },
  { value: "Database", label: "Database (ERD & Data Modeling)", icon: <Database className="w-3.5 h-3.5 text-blue-500" /> },
  { value: "Server", label: "Server (Infrastructure & Topology)", icon: <Server className="w-3.5 h-3.5 text-indigo-500" /> },
  { value: "FileText", label: "FileText (Documentation & Specs)", icon: <FileText className="w-3.5 h-3.5 text-emerald-500" /> },
  { value: "Milestone", label: "Milestone (Delivery Checkpoint)", icon: <Milestone className="w-3.5 h-3.5 text-amber-500" /> },
];

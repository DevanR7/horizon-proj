"use client";

import React, { useState } from "react";
import {
  FileText,
  Workflow,
  Database,
  GitBranch,
  ShieldCheck,
  Server,
  Terminal,
  Activity,
  CheckCircle2,
  Copy,
  Check,
  ChevronRight,
  Layers,
  ArrowRight,
} from "lucide-react";
import type { ProcessFlowStep } from "../types";

interface ProcessArtifactCanvasProps {
  step: ProcessFlowStep;
  isId: boolean;
  className?: string;
}

export function ProcessArtifactCanvas({
  step,
  isId,
  className = "",
}: ProcessArtifactCanvasProps) {
  const [activeTab, setActiveTab] = useState<"schematic" | "spec" | "tooling">("schematic");
  const [copied, setCopied] = useState(false);

  const stepNum = step.stepNumber;

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden shadow-xl flex flex-col ${className}`}
    >
      {/* ─── Top Terminal Header Bar ─── */}
      <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3 text-xs select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 mr-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <span className="font-mono text-[11px] text-slate-400 font-semibold tracking-wider">
            ARTIFACT // PHASE-{stepNum}
          </span>
        </div>

        {/* Mini Tab Switcher */}
        <div className="flex items-center bg-slate-950/80 rounded-lg p-0.5 border border-slate-800 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setActiveTab("schematic")}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 ${
              activeTab === "schematic"
                ? "bg-slate-800 text-white font-medium shadow-xs"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {isId ? "Cetak Biru" : "Schematic"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("spec")}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 ${
              activeTab === "spec"
                ? "bg-slate-800 text-white font-medium shadow-xs"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {isId ? "Spesifikasi" : "Specifications"}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tooling")}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 ${
              activeTab === "tooling"
                ? "bg-slate-800 text-white font-medium shadow-xs"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {isId ? "Perangkat" : "Tooling"}
          </button>
        </div>
      </div>

      {/* ─── Canvas Content Body ─── */}
      <div className="p-5 flex-1 flex flex-col justify-between font-sans">
        {activeTab === "schematic" && (
          <div className="space-y-4">
            {/* Phase 01: Workflow & Scoping Diagram */}
            {stepNum === "01" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800/80">
                  <span className="flex items-center gap-1.5 text-sky-400">
                    <Workflow className="w-3.5 h-3.5" />
                    <span>Domain Entity & User Flow Topology</span>
                  </span>
                  <span className="text-[10px] text-slate-500">BPMN 2.0 / RFC SPEC</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 py-2">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-2">
                    <span className="font-mono text-[10px] text-sky-400 uppercase font-semibold">01. INGESTION</span>
                    <p className="text-xs font-medium text-slate-200">Problem Framing & User Stories</p>
                    <span className="font-mono text-[10px] text-slate-400">RFC Scope Document</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-2">
                    <span className="font-mono text-[10px] text-sky-400 uppercase font-semibold">02. VALIDATION</span>
                    <p className="text-xs font-medium text-slate-200">Domain Boundary Mapping</p>
                    <span className="font-mono text-[10px] text-slate-400">Entity Relationships</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-2">
                    <span className="font-mono text-[10px] text-sky-400 uppercase font-semibold">03. ARCH FLOW</span>
                    <p className="text-xs font-medium text-slate-200">State Transition Matrix</p>
                    <span className="font-mono text-[10px] text-slate-400">Zero Deadlock State</span>
                  </div>
                  <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-800/60 flex flex-col justify-between space-y-2">
                    <span className="font-mono text-[10px] text-emerald-400 uppercase font-semibold">04. DELIVERABLE</span>
                    <p className="text-xs font-medium text-slate-100">Functional Spec & Workflow</p>
                    <span className="font-mono text-[10px] text-sky-300">Signed-off MVP</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-300 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-400">
                    {isId ? "Keluaran Utama: Diagram Alur + Spesifikasi Kebutuhan Fungsional (RFC)" : "Primary Outcome: Architecture Workflow + Approved Functional RFC"}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    VERIFIED
                  </span>
                </div>
              </div>
            )}

            {/* Phase 02: Relational Database Schema & OpenAPI Contract */}
            {stepNum === "02" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800/80">
                  <span className="flex items-center gap-1.5 text-sky-400">
                    <Database className="w-3.5 h-3.5" />
                    <span>Prisma Schema & REST/tRPC Contract</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(`model Workspace {\n  id        String   @id @default(cuid())\n  slug      String   @unique\n  name      String\n  plan      PlanType @default(STANDARD)\n  createdAt DateTime @default(now())\n  @@index([slug])\n}`)}
                    className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 rounded px-1"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? "Copied" : "Copy Schema"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                  {/* Schema Preview */}
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">schema.prisma</div>
                    <pre className="text-[11px] text-slate-300 leading-relaxed overflow-x-auto">
                      <code>
{`model EnterpriseTenant {
  id        String   @id @default(uuid())
  slug      String   @unique
  slaTier   String   @default("99.98%")
  status    Status   @default(ACTIVE)
  auditLogs AuditLog[]

  @@index([slug])
}`}
                      </code>
                    </pre>
                  </div>

                  {/* API Contract Preview */}
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">openapi_spec.json</div>
                    <pre className="text-[11px] text-sky-300 leading-relaxed overflow-x-auto">
                      <code>
{`POST /api/v1/workspaces
Status: 201 Created
Content-Type: application/json
{
  "code": 200,
  "data": { "workspaceId": "ws_01f9" },
  "latencyMs": 14.2
}`}
                      </code>
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* Phase 03: Git Branch Pipeline & Quality Gates */}
            {stepNum === "03" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800/80">
                  <span className="flex items-center gap-1.5 text-sky-400">
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Version Control Workflow & Quality Gates</span>
                  </span>
                  <span className="text-[10px] text-slate-500">TRUNK-BASED // GITHUB ACTIONS</span>
                </div>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="font-mono text-slate-200">feature/core-service-layer</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">TypeScript Strict Checked</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-sky-400" />
                      <span className="font-mono text-slate-200">staging / integration test</span>
                    </div>
                    <span className="font-mono text-[11px] text-emerald-400">Automated Vitest // 100% Pass</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-indigo-400" />
                      <span className="font-mono text-slate-200">main / production release</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-300">Reviewed & Merged via PR</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-center">
                  <div className="p-2 rounded-lg bg-slate-900/50 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">TYPE ERRORS</span>
                    <span className="text-xs font-semibold text-emerald-400">0 Reported</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900/50 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">TEST COVERAGE</span>
                    <span className="text-xs font-semibold text-sky-400">&gt; 92% Core Logic</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900/50 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">BUNDLE BUDGET</span>
                    <span className="text-xs font-semibold text-slate-200">&lt; 140 kB First Load</span>
                  </div>
                </div>
              </div>
            )}

            {/* Phase 04: Production Telemetry & Deployment */}
            {stepNum === "04" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-800/80">
                  <span className="flex items-center gap-1.5 text-sky-400">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Production Telemetry & Availability Enclave</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-semibold">ALL NODES ONLINE</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                    <span className="text-[10px] text-slate-500 block uppercase">TARGET SLA</span>
                    <span className="text-sm font-bold text-sky-400 mt-1 block">99.98%</span>
                    <span className="text-[9px] text-slate-400">High Reliability</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                    <span className="text-[10px] text-slate-500 block uppercase">EDGE LATENCY</span>
                    <span className="text-sm font-bold text-emerald-400 mt-1 block">&lt; 28 ms</span>
                    <span className="text-[9px] text-slate-400">CDN Cached</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                    <span className="text-[10px] text-slate-500 block uppercase">LIGHTHOUSE</span>
                    <span className="text-sm font-bold text-slate-100 mt-1 block">98 / 100</span>
                    <span className="text-[9px] text-slate-400">Core Web Vitals</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                    <span className="text-[10px] text-slate-500 block uppercase">ROLLBACK</span>
                    <span className="text-sm font-bold text-sky-400 mt-1 block">&lt; 15 sec</span>
                    <span className="text-[9px] text-slate-400">Instant Rollback</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-xs font-mono text-slate-300 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-sky-400" />
                    <span>Global Distribution: Frankfurt, Singapore, Jakarta Multi-Region</span>
                  </div>
                  <span className="text-[10px] text-emerald-400">ENCLAVE SECURED</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Detailed Specifications */}
        {activeTab === "spec" && (
          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">
                {isId ? "Objektif Utama" : "Core Objective"}
              </span>
              <p className="text-slate-200 leading-relaxed font-sans">
                {isId && step.descId ? step.descId : step.desc}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <span className="text-[10px] text-sky-400 uppercase tracking-wider block font-semibold">
                {isId ? "Luaran Terverifikasi (Deliverable)" : "Verified Deliverable"}
              </span>
              <div className="flex items-center gap-2 text-slate-100 font-sans font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{isId && step.deliverableId ? step.deliverableId : step.deliverable}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">
                {isId ? "Kriteria Kelulusan (Gate Approval)" : "Gate Approval Criteria"}
              </span>
              <p className="text-slate-300 font-sans text-xs">
                {stepNum === "01" && (isId ? "Dokumen kebutuhan & diagram alur disetujui tanpa ruang lingkup ambigu." : "Approved RFC specifications and zero-deadlock flowcharts.")}
                {stepNum === "02" && (isId ? "Skema relasional ternormalisasi dan endpoint kontrak API teruji di Figma." : "Normalized DB schema with strict types and interactive prototype.")}
                {stepNum === "03" && (isId ? "Zero TypeScript error, 100% tes lolos, dan PR disetujui peer reviewer." : "Zero TypeScript compilation errors and passed automated tests.")}
                {stepNum === "04" && (isId ? "Produksi live tanpa error fatal, skor Lighthouse > 90, dan dokumentasi lengkap." : "Zero downtime deployment, Lighthouse > 90, verified audit.")}
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Tooling Stack */}
        {activeTab === "tooling" && (
          <div className="space-y-4">
            <div className="text-xs text-slate-400 font-mono pb-2 border-b border-slate-800">
              {isId ? "Peralatan & Pustaka Industri Terpakai:" : "Industry Tools & Frameworks Leveraged:"}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {stepNum === "01" && (
                <>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">Figma FigJam</span>
                    <span className="text-[10px] text-slate-500">Mapping & User Flow</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">Whimsical</span>
                    <span className="text-[10px] text-slate-500">BPMN Flowcharting</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">Notion RFC</span>
                    <span className="text-[10px] text-slate-500">PRD & Requirements</span>
                  </div>
                </>
              )}

              {stepNum === "02" && (
                <>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">Prisma ORM</span>
                    <span className="text-[10px] text-slate-500">Schema & Migrations</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">PostgreSQL</span>
                    <span className="text-[10px] text-slate-500">Relational Modeling</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">OpenAPI</span>
                    <span className="text-[10px] text-slate-500">Contract Testing</span>
                  </div>
                </>
              )}

              {stepNum === "03" && (
                <>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">Next.js 16</span>
                    <span className="text-[10px] text-slate-500">App Router & RSC</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">TypeScript</span>
                    <span className="text-[10px] text-slate-500">Strict Type Safety</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">Git & GitHub</span>
                    <span className="text-[10px] text-slate-500">Branching & PRs</span>
                  </div>
                </>
              )}

              {stepNum === "04" && (
                <>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">GitHub Actions</span>
                    <span className="text-[10px] text-slate-500">Automated CI/CD</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">Docker</span>
                    <span className="text-[10px] text-slate-500">Reproducible Enclave</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-200">
                    <span className="text-sky-400 block font-bold text-sm">Cloudflare</span>
                    <span className="text-[10px] text-slate-500">Edge CDN & DDoS Shield</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ─── Bottom Footer Status Strip ─── */}
        <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
            <span>STANDARDS COMPLIANT // HORIZON RE</span>
          </div>
          <span className="text-slate-500">
            {isId ? "Metodologi Teruji" : "Production Grade"}
          </span>
        </div>
      </div>
    </div>
  );
}

export default ProcessArtifactCanvas;

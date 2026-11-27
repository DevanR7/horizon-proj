"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Info,
  BookOpen,
  Cpu,
  ShieldCheck,
  TrendingUp,
  Award,
  Layers,
} from "lucide-react";
import {
  Input,
  ExpandableCard,
  RichTextEditor,
  TabSwitcher,
} from "@/components/ui";
import { InlineAITranslateAssist } from "@/components/admin";
import { useLanguage } from "@/context/LanguageContext";
import { stripHtml } from "@/lib/utils";
import {
  parseProjectCaseStudy,
  serializeProjectCaseStudy,
  StructuredCaseStudy,
} from "@/lib/project-case-study";

interface ProjectNarrativeSectionProps {
  shortDesc: string;
  setShortDesc: (val: string) => void;
  fullDesc: string;
  setFullDesc: (val: string) => void;
  errors: Record<string, string>;
  clearError: (field: string) => void;
}

export function ProjectNarrativeSection({
  shortDesc,
  setShortDesc,
  fullDesc,
  setFullDesc,
  errors,
  clearError,
}: ProjectNarrativeSectionProps) {
  const { t, language } = useLanguage();
  const isId = language === "id";

  // Check initial structured state
  const initialParsed = useRef(parseProjectCaseStudy(fullDesc));

  const [editorMode, setEditorMode] = useState<"structured" | "freeform">(
    initialParsed.current.isStructured ? "structured" : "freeform"
  );

  // Structured fields
  const [role, setRole] = useState(initialParsed.current.vitals.role || "");
  const [timeline, setTimeline] = useState(initialParsed.current.vitals.timeline || "");
  const [clientOrContext, setClientOrContext] = useState(
    initialParsed.current.vitals.clientOrContext || ""
  );
  const [targetPlatform, setTargetPlatform] = useState(
    initialParsed.current.vitals.targetPlatform || ""
  );
  const [deliverablesStr, setDeliverablesStr] = useState(
    initialParsed.current.vitals.deliverables?.join(", ") || ""
  );

  const [problemStatement, setProblemStatement] = useState(
    initialParsed.current.problemStatement || ""
  );
  const [architecture, setArchitecture] = useState(
    initialParsed.current.architecture || ""
  );
  const [challenges, setChallenges] = useState(
    initialParsed.current.challenges || ""
  );
  const [impact, setImpact] = useState(initialParsed.current.impact || "");
  const [keyLearnings, setKeyLearnings] = useState(
    initialParsed.current.keyLearnings || ""
  );

  // Freeform raw content
  const [freeformText, setFreeformText] = useState(
    initialParsed.current.rawContent || (!initialParsed.current.isStructured ? fullDesc : "")
  );

  // Sync structured state to parent fullDesc
  const isInternalUpdate = useRef(false);

  const updateStructuredFullDesc = (overrides: Partial<StructuredCaseStudy> = {}) => {
    isInternalUpdate.current = true;
    const deliverables = deliverablesStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: StructuredCaseStudy = {
      vitals: {
        role: overrides.vitals?.role ?? role,
        timeline: overrides.vitals?.timeline ?? timeline,
        clientOrContext: overrides.vitals?.clientOrContext ?? clientOrContext,
        targetPlatform: overrides.vitals?.targetPlatform ?? targetPlatform,
        deliverables: overrides.vitals?.deliverables ?? deliverables,
      },
      problemStatement: overrides.problemStatement ?? problemStatement,
      architecture: overrides.architecture ?? architecture,
      challenges: overrides.challenges ?? challenges,
      impact: overrides.impact ?? impact,
      keyLearnings: overrides.keyLearnings ?? keyLearnings,
      freeform: overrides.freeform ?? freeformText,
    };

    setFullDesc(serializeProjectCaseStudy(payload));
  };

  const handleModeChange = (newMode: "structured" | "freeform") => {
    setEditorMode(newMode);
    if (newMode === "freeform") {
      // Revert to freeformText
      setFullDesc(freeformText || "");
    } else {
      // Save structured payload
      updateStructuredFullDesc();
    }
  };

  return (
    <ExpandableCard
      title={isId ? "Narasi Rekayasa & Studi Kasus" : "Engineering Narrative & Case Study"}
      description={
        isId
          ? "Struktur dokumentasi studi kasus berstandar industri dengan 4 pilar rekayasa."
          : "Industry-standard case study architecture powered by 4 engineering pillars."
      }
      icon={<FileText className="w-4 h-4 text-sky-500" />}
      defaultExpanded={true}
    >
      {/* 1. Deskripsi Singkat (Supports RichText Alignment: Center / Justify / Left / Right) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
            <span>
              {t.admin.projects.fieldShortDesc} <span className="text-rose-500">*</span>
            </span>
            <span className="text-[11px] font-normal text-zinc-400">
              ({stripHtml(shortDesc).length}/240 {t.admin.projects.charCount})
            </span>
          </label>
          <InlineAITranslateAssist
            value={shortDesc}
            onApply={setShortDesc}
            fieldType="subheading"
          />
        </div>
        <div id="project-form-short-desc">
          <RichTextEditor
            value={shortDesc}
            minHeight={96}
            maxHeight={260}
            allowExpand={false}
            placeholder={t.admin.projects.fieldShortDescPlaceholder}
            onChange={(val) => {
              setShortDesc(val);
              clearError("shortDesc");
            }}
            error={errors.shortDesc}
            helperText={`${t.admin.projects.fieldShortDescPlaceholder} Pengaturan perataan (Center / Justify) dari editor diterapkan pada beranda dan daftar proyek.`}
            required
          />
        </div>
      </div>

      {/* 2. Format Mode Switcher */}
      <div className="pt-4 border-t border-zinc-100 dark:border-white/5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold font-geist uppercase tracking-wider text-slate-800 dark:text-slate-200">
              {isId ? "Format Dokumentasi Studi Kasus" : "Case Study Documentation Mode"}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isId
                ? "Pilih antara mode terstruktur 4-pilar atau mode editor bebas (HTML/Markdown)."
                : "Select between 4-pillar structured format or freeform WYSIWYG editor."}
            </p>
          </div>

          <TabSwitcher<"structured" | "freeform">
            tabs={[
              {
                id: "structured",
                label: isId ? "Studi Kasus 4 Bab (Rekomendasi)" : "4-Pillar Case Study",
                icon: <Layers className="w-3.5 h-3.5" />,
              },
              {
                id: "freeform",
                label: isId ? "Editor Bebas (WYSIWYG)" : "Freeform Editor",
                icon: <FileText className="w-3.5 h-3.5" />,
              },
            ]}
            activeTab={editorMode}
            onChange={handleModeChange}
            size="sm"
          />
        </div>

        {/* MODE A: STRUCTURED 4-PILLAR ARCHITECTURE */}
        {editorMode === "structured" ? (
          <div className="space-y-6 pt-2">
            {/* Project Vitals Sub-Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-4">
              <h5 className="text-xs font-bold font-mono uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>{isId ? "Ringkasan Spesifikasi (Project Vitals)" : "Project Vitals Matrix"}</span>
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {isId ? "Peran Rekayasa" : "Engineering Role"}
                  </label>
                  <Input
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      updateStructuredFullDesc({ vitals: { role: e.target.value } });
                    }}
                    placeholder="e.g. Lead Systems Architect & Full-Stack Developer"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {isId ? "Linimasa Waktu" : "Timeline"}
                  </label>
                  <Input
                    value={timeline}
                    onChange={(e) => {
                      setTimeline(e.target.value);
                      updateStructuredFullDesc({ vitals: { timeline: e.target.value } });
                    }}
                    placeholder="e.g. Q2 2024 (4 Bulan Produksi)"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {isId ? "Konteks Klien / Domain" : "Client Context / Domain"}
                  </label>
                  <Input
                    value={clientOrContext}
                    onChange={(e) => {
                      setClientOrContext(e.target.value);
                      updateStructuredFullDesc({ vitals: { clientOrContext: e.target.value } });
                    }}
                    placeholder="e.g. Enterprise Logistics Platform"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    {isId ? "Arsitektur Target" : "Target Architecture"}
                  </label>
                  <Input
                    value={targetPlatform}
                    onChange={(e) => {
                      setTargetPlatform(e.target.value);
                      updateStructuredFullDesc({ vitals: { targetPlatform: e.target.value } });
                    }}
                    placeholder="e.g. Next.js, Node.js Microservices, PostgreSQL"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  {isId ? "Komponen Utama (Pisahkan dengan koma)" : "Core Deliverables (Comma separated)"}
                </label>
                <Input
                  value={deliverablesStr}
                  onChange={(e) => {
                    setDeliverablesStr(e.target.value);
                    const items = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
                    updateStructuredFullDesc({ vitals: { deliverables: items } });
                  }}
                  placeholder="e.g. Real-Time Telemetry, Role-Based ACL, Automated Reporting"
                />
              </div>
            </div>

            {/* Bab 01: Masalah Bisnis & Latar Belakang */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-500" />
                <span>{isId ? "01. Latar Belakang & Masalah Bisnis" : "01. Background & Problem Statement"}</span>
              </label>
              <RichTextEditor
                minHeight={110}
                maxHeight={320}
                value={problemStatement}
                onChange={(val) => {
                  setProblemStatement(val);
                  updateStructuredFullDesc({ problemStatement: val });
                }}
                placeholder={
                  isId
                    ? "Jelaskan kondisi sebelum sistem ini ada, inefisiensi manual, atau tantangan bisnis yang harus diselesaikan..."
                    : "Detail the previous manual bottlenecks, business pain points, or scalability limits before this system was built..."
                }
              />
            </div>

            {/* Bab 02: Arsitektur & Keputusan Sistem */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-sky-500" />
                <span>{isId ? "02. Keputusan Arsitektur & Skema Sistem" : "02. Architecture & Technical Decisions"}</span>
              </label>
              <RichTextEditor
                minHeight={110}
                maxHeight={320}
                value={architecture}
                onChange={(val) => {
                  setArchitecture(val);
                  updateStructuredFullDesc({ architecture: val });
                }}
                placeholder={
                  isId
                    ? "Mengapa stack ini dipilih? Bagaimana data flow dirancang, skema database, atau caching layer..."
                    : "Why this stack was chosen, database schema trade-offs, state management, or data pipeline flow..."
                }
              />
            </div>

            {/* Bab 03: Tantangan Rekayasa & Solusi */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-500" />
                <span>{isId ? "03. Tantangan Rekayasa & Solusi Nyata" : "03. Engineering Challenges & Solutions"}</span>
              </label>
              <RichTextEditor
                minHeight={110}
                maxHeight={320}
                value={challenges}
                onChange={(val) => {
                  setChallenges(val);
                  updateStructuredFullDesc({ challenges: val });
                }}
                placeholder={
                  isId
                    ? "Masalah konkurensi, latensi query, race conditions, atau integrasi pihak ketiga yang berhasil Anda taklukkan..."
                    : "Concurrency issues, query latency optimization, race conditions, or third-party roadblocks overcome..."
                }
              />
            </div>

            {/* Bab 04: Dampak Kuantitatif & Hasil Terukur */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                <span>{isId ? "04. Dampak Kuantitatif & Hasil Terukur" : "04. Measurable Impact & Key Metrics"}</span>
              </label>
              <RichTextEditor
                minHeight={96}
                maxHeight={300}
                value={impact}
                onChange={(val) => {
                  setImpact(val);
                  updateStructuredFullDesc({ impact: val });
                }}
                placeholder={
                  isId
                    ? "Sebutkan angka riil: percepatan waktu dari 4 jam ke 2 menit, latensi p95 < 60ms, zero-downtime deploy..."
                    : "Highlight real numbers: 4hr to 2min reduction, p95 latency < 60ms, 99.9% uptime, data accuracy lift..."
                }
              />
            </div>

            {/* Bab Tambahan: Pembelajaran Teknis */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isId ? "Refleksi Rekayasa (Opsional)" : "Engineering Takeaways (Optional)"}
              </label>
              <RichTextEditor
                minHeight={96}
                maxHeight={300}
                value={keyLearnings}
                onChange={(val) => {
                  setKeyLearnings(val);
                  updateStructuredFullDesc({ keyLearnings: val });
                }}
                placeholder={
                  isId
                    ? "Apa yang Anda pelajari dan apa yang akan Anda lakukan secara berbeda jika membangun ulang sistem ini?"
                    : "What did this project teach you and what would you architecturalize differently in hindsight?"
                }
              />
            </div>
          </div>
        ) : (
          /* MODE B: FREEFORM RICH TEXT EDITOR */
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {t.admin.projects.fieldFullDesc}
              </label>
              <InlineAITranslateAssist
                value={freeformText}
                onApply={(val) => {
                  setFreeformText(val);
                  setFullDesc(val);
                }}
                fieldType="description"
              />
            </div>

            <RichTextEditor
              value={freeformText}
              onChange={(val) => {
                setFreeformText(val);
                setFullDesc(val);
              }}
              placeholder={t.admin.projects.fieldShortDescPlaceholder}
              minHeight={260}
              helperText={
                isId
                  ? "Format teks bebas dengan fitur bullet, numbering, perataan paragraf, dan mode layar penuh."
                  : "Format freeform text with bullets, numbering, alignment, and full-screen expansion mode."
              }
            />
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-sky-500/5 border border-sky-500/15 flex items-start gap-2 text-zinc-600 dark:text-zinc-400 text-xs">
          <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
          <span>
            <strong>{isId ? "Standar Rekayasa Portofolio:" : "Engineering Portfolio Standard:"}</strong>{" "}
            {isId
              ? "Format 4-bab terstruktur sangat direkomendasikan untuk posisi senior karena memberikan kejelasan arsitektur dan dampak bisnis nyata kepada hiring manager."
              : "The 4-pillar structured format is strongly recommended for senior roles because it showcases technical trade-offs and business impact clearly to hiring managers."}
          </span>
        </div>
      </div>
    </ExpandableCard>
  );
}

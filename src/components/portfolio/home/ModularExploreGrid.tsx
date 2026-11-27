"use client";

import React from "react";
import Link from "next/link";
import {
  GsapReveal,
  GsapMaskReveal,
  GsapBatchGrid,
  GsapStaggerItem,
} from "@/components/ui/GsapReveal";
import { useLanguage, T } from "@/context/LanguageContext";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { cn, stripHtml } from "@/lib/utils";
import {
  Cpu,
  ShieldCheck,
  Layers,
  BriefcaseBusiness,
  Award,
  Users,
  Compass,
  Zap,
  Terminal,
  Workflow,
  Sparkles,
  ArrowRight,
  Code2,
} from "lucide-react";

export interface ExploreCardItem {
  id: number;
  title: string;
  titleId?: string | null;
  description: string;
  descriptionId?: string | null;
  href: string;
  iconName?: string | null;
  badgeText?: string | null;
  badgeTextId?: string | null;
  buttonText?: string | null;
  buttonTextId?: string | null;
  glowColor?: string | null;
  order: number;
  isActive: boolean;
}

export interface ModularExploreGridProps {
  cards?: ExploreCardItem[];
}

const DEFAULT_CARDS: ExploreCardItem[] = [
  {
    id: 1,
    title: "About & Ethos",
    titleId: "Etos Arsitektur & Profil",
    description: "Work philosophy, systems thinking, and multidisciplinary capability pillars.",
    descriptionId: "Filosofi kerja, pola pikir sistemik, dan pilar kapabilitas multidisiplin.",
    href: "/about",
    iconName: "Cpu",
    buttonText: "Read Profile",
    buttonTextId: "Baca Profil",
    order: 1,
    isActive: true,
  },
  {
    id: 2,
    title: "Process & Flow",
    titleId: "Alur & Metodologi",
    description: "4-stage execution cycle: discovery, architecture design, verified delivery, and growth.",
    descriptionId: "Siklus eksekusi 4 tahap: penjajakan, perancangan arsitektur, implementasi teruji, dan pertumbuhan.",
    href: "/about#process",
    iconName: "ShieldCheck",
    buttonText: "View Process",
    buttonTextId: "Lihat Proses",
    order: 2,
    isActive: true,
  },
  {
    id: 3,
    title: "Case Studies",
    titleId: "Studi Kasus Proyek",
    description: "Production web systems, digital marketing campaigns, and creative showcase.",
    descriptionId: "Aplikasi web produksi, sistem informasi terdistribusi, dan portofolio rekayasa.",
    href: "/projects",
    iconName: "Layers",
    buttonText: "View Projects",
    buttonTextId: "Lihat Proyek",
    order: 3,
    isActive: true,
  },
  {
    id: 4,
    title: "Track Record",
    titleId: "Rekam Jejak Karier",
    description: "Professional engineering trajectory, strategic responsibilities, and leadership impact.",
    descriptionId: "Lintasan karier profesional, tanggung jawab strategis, dan dampak kepemimpinan.",
    href: "/experience",
    iconName: "BriefcaseBusiness",
    buttonText: "View Experience",
    buttonTextId: "Lihat Pengalaman",
    order: 4,
    isActive: true,
  },
  {
    id: 5,
    title: "Certifications & Honors",
    titleId: "Sertifikasi & Lisensi",
    description: "Verified cloud engineering credentials, technical certifications, and accreditations.",
    descriptionId: "Kredensial rekayasa cloud terverifikasi, sertifikasi kompetensi, dan akreditasi keahlian.",
    href: "/certificates",
    iconName: "Award",
    buttonText: "View Certifications",
    buttonTextId: "Lihat Sertifikasi",
    order: 5,
    isActive: true,
  },
  {
    id: 6,
    title: "Activity & Leadership",
    titleId: "Kegiatan & Kepemimpinan",
    description: "Governance footprints, technical community initiatives, and committee leadership.",
    descriptionId: "Jejak kepengurusan organisasi, inisiatif komunitas teknologi, dan kepanitiaan.",
    href: "/experience?tab=organization",
    iconName: "Users",
    buttonText: "View Organizations",
    buttonTextId: "Lihat Organisasi & Aktivitas",
    order: 6,
    isActive: true,
  },
];

function resolveCardIcon(name?: string | null) {
  const key = (name || "").toLowerCase().trim();
  switch (key) {
    case "cpu":
      return Cpu;
    case "shieldcheck":
    case "shield":
      return ShieldCheck;
    case "layers":
      return Layers;
    case "briefcase":
    case "briefcasebusiness":
      return BriefcaseBusiness;
    case "award":
      return Award;
    case "users":
      return Users;
    case "zap":
      return Zap;
    case "terminal":
      return Terminal;
    case "workflow":
      return Workflow;
    case "sparkles":
      return Sparkles;
    case "code":
    case "code2":
      return Code2;
    default:
      return Compass;
  }
}

function normalizeExploreHref(href: string) {
  const trimmed = href.trim();
  if (trimmed === "/process") return "/about#process";
  if (trimmed === "/activities") return "/experience?tab=organization";
  return trimmed || "/about";
}

export function ModularExploreGrid({ cards }: ModularExploreGridProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const displayCards = cards && cards.length > 0 ? cards : DEFAULT_CARDS;
  const gridColsClass =
    displayCards.length === 1
      ? "grid-cols-1 max-w-2xl"
      : displayCards.length === 2 || displayCards.length === 4
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      id="explore"
      aria-labelledby="explore-heading"
      className="relative z-20 w-full pt-16 sm:pt-20 pb-10 sm:pb-14 bg-mono-canvas scroll-mt-20"
    >
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        {/* Top Header & Subheader */}
        <div className="mb-8 sm:mb-10 max-w-2xl">
          <GsapMaskReveal delay={0} duration={0.7}>
            <h2
              id="explore-heading"
              className="font-geist text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              <T k="explore.title" fallback="Explore the Multidisciplinary Portfolio" />
            </h2>
          </GsapMaskReveal>
          <GsapReveal delay={0.07} yOffset={14} duration={0.6}>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {isId
                ? "Akses cepat ke profil profesional, studi kasus sistem, sertifikasi, dan rekam jejak."
                : "Direct pathways to professional profile, engineering case studies, credentials, and track record."}
            </p>
          </GsapReveal>
        </div>

        {/* Directory Cards Grid Placed Directly Beneath Header */}
        <GsapBatchGrid
          stagger={0.06}
          yOffset={18}
          duration={0.64}
          batchMax={3}
          className={cn("grid gap-3.5 sm:gap-4 lg:gap-5", gridColsClass)}
        >
          {displayCards.map((card, idx) => {
            const Icon = resolveCardIcon(card.iconName);
            const title = isId && card.titleId ? card.titleId : card.title;
            const desc =
              isId && stripHtml(card.descriptionId).trim()
                ? card.descriptionId
                : card.description;
            const btnText =
              isId && card.buttonTextId
                ? card.buttonTextId
                : card.buttonText || (isId ? "Buka Halaman" : "Open Page");
            const badge = isId && card.badgeTextId ? card.badgeTextId : card.badgeText;
            const targetHref = normalizeExploreHref(card.href);

            return (
              <GsapStaggerItem key={card.id || idx} className="h-full">
                <Link
                  href={targetHref}
                  className="p-4 sm:p-5 rounded-xl bg-mono-surface border border-mono-border-subtle hover:border-mono-border-hover transition-colors group flex flex-col justify-between h-full min-h-[156px] sm:min-h-[176px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 dark:focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-mono-canvas"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-700 dark:text-sky-400 shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      {badge && (
                        <span className="px-2 py-0.5 rounded-md bg-mono-surface-muted text-xs font-geist font-medium text-slate-700 dark:text-slate-300 border border-mono-border-subtle">
                          {badge}
                        </span>
                      )}
                    </div>

                    <h3 className="font-geist text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-1.5 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                      {title}
                    </h3>

                    <RichTextContent
                      content={desc}
                      defaultAlign="left"
                      hyphenatePlain={true}
                      lang={isId ? "id" : "en"}
                      className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                    />
                  </div>

                  <div className="mt-4 pt-3 border-t border-mono-border-subtle/70 flex items-center justify-between text-xs font-semibold text-sky-700 dark:text-sky-400">
                    <span>{btnText}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </GsapStaggerItem>
            );
          })}
        </GsapBatchGrid>
      </div>
    </section>
  );
}

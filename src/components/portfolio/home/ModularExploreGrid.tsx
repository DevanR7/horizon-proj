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
    title: "About & Work Ethos",
    titleId: "Profil, Etos & Prinsip Kerja",
    description:
      "Information Systems honors background (GPA 3.93), professional work commitments, and 4 capability pillars.",
    descriptionId:
      "Latar belakang S1 Sistem Informasi (Cum Laude, IPK 3,93), komitmen kerja profesional, dan 4 pilar kapabilitas.",
    href: "/about",
    iconName: "Cpu",
    buttonText: "Read Profile",
    buttonTextId: "Baca Profil",
    order: 1,
    isActive: true,
  },
  {
    id: 2,
    title: "Execution Process",
    titleId: "Alur Kerja & Disiplin Eksekusi",
    description:
      "4-stage workflow from data verification and schema design to automated QA and clean production release.",
    descriptionId:
      "Pendekatan 4 tahap dari verifikasi data dan pemodelan database hingga pengujian otomatis dan rilis rapi.",
    href: "/about#process",
    iconName: "ShieldCheck",
    buttonText: "View Process",
    buttonTextId: "Lihat Alur Kerja",
    order: 2,
    isActive: true,
  },
  {
    id: 3,
    title: "Selected Works",
    titleId: "Karya & Sistem Produksi",
    description:
      "Case studies covering a 40-module ERP (>100 tables), B2B portal, and automated reservation platform.",
    descriptionId:
      "Studi kasus sistem ERP 40 modul (>100 tabel), portal B2B, dan platform reservasi dengan payment gateway.",
    href: "/projects",
    iconName: "Layers",
    buttonText: "View Projects",
    buttonTextId: "Lihat Karya",
    order: 3,
    isActive: true,
  },
  {
    id: 4,
    title: "Track Record & Education",
    titleId: "Rekam Jejak & Pendidikan",
    description:
      "Industrial web engineering roles, vocational multimedia roots, and Cum Laude Information Systems degree.",
    descriptionId:
      "Riwayat rekayasa perangkat lunak industri, fondasi Multimedia SMK, hingga S1 Sistem Informasi Cum Laude.",
    href: '/experience',
    iconName: "BriefcaseBusiness",
    buttonText: "View Experience",
    buttonTextId: "Lihat Riwayat",
    order: 4,
    isActive: true,
  },
  {
    id: 5,
    title: "Credentials & HAKI",
    titleId: "Sertifikasi, Kursus & HAKI",
    description:
      "BNSP 3D, APTI Motion Graphic, Dicoding tracks, Kemenkumham HAKI book copyright, TOEFL ITP, and IELC.",
    descriptionId:
      "Sertifikat BNSP 3D, APTI Motion Graphic, Dicoding SQL & PM, HAKI buku Kemenkumham, TOEFL ITP, dan IELC.",
    href: "/certificates",
    iconName: "Award",
    buttonText: "View Credentials",
    buttonTextId: "Lihat Kredensial",
    order: 5,
    isActive: true,
  },
  {
    id: 6,
    title: "Leadership & Community",
    titleId: "Organisasi & Kepemimpinan",
    description:
      "BEM FIKOM executive board, FICPACT x INDODAX committee chair, lab teaching assistant, and academic exchange.",
    descriptionId:
      "Kepengurusan BEM FIKOM, Ketua Panitia FICPACT x INDODAX 2024, Asisten Dosen Jaringan Komputer, dan KKL.",
    href: "/experience?tab=organization",
    iconName: "Users",
    buttonText: "View Leadership",
    buttonTextId: "Lihat Organisasi",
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
              <T k="explore.title" fallback="Explore Profile, Systems & Credentials" />
            </h2>
          </GsapMaskReveal>
          <GsapReveal delay={0.07} yOffset={14} duration={0.6}>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {isId
                ? "Akses cepat ke profil Sistem Informasi, studi kasus ERP & aplikasi web, sertifikasi resmi, serta jejak kepemimpinan."
                : "Direct pathways to Information Systems profile, ERP & web case studies, verified credentials, and leadership record."}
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

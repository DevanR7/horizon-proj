"use client";

import React from "react";
import { Card3D } from "@/components/ui/Card3D";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { useLanguage, T } from "@/context/LanguageContext";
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
    buttonText: "Read Narrative",
    buttonTextId: "Baca Narasi",
    glowColor: "rgba(14, 165, 233, 0.25)",
    order: 1,
    isActive: true,
  },
  {
    id: 2,
    title: "Process & Flow",
    titleId: "Alur & Metodologi",
    description: "4-stage execution cycle: discovery & scoping, strategic design, verified delivery, and measurable growth.",
    descriptionId: "Siklus eksekusi 4 tahap: penjajakan, perancangan arsitektur, implementasi teruji, dan pertumbuhan.",
    href: "/process",
    iconName: "ShieldCheck",
    buttonText: "View Process",
    buttonTextId: "Lihat Proses",
    glowColor: "rgba(14, 165, 233, 0.25)",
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
    glowColor: "rgba(16, 185, 129, 0.25)",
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
    glowColor: "rgba(245, 158, 11, 0.25)",
    order: 4,
    isActive: true,
  },
  {
    id: 5,
    title: "Certifications & Honors",
    titleId: "Sertifikasi & Lisensi",
    description: "Verified cloud engineering credentials, technical certifications, and specialized accreditations.",
    descriptionId: "Kredensial rekayasa cloud terverifikasi, sertifikasi kompetensi, dan akreditasi keahlian.",
    href: "/certificates",
    iconName: "Award",
    buttonText: "View Certifications",
    buttonTextId: "Lihat Sertifikasi",
    glowColor: "rgba(56, 189, 248, 0.25)",
    order: 5,
    isActive: true,
  },
  {
    id: 6,
    title: "Activity & Leadership",
    titleId: "Kegiatan & Kepemimpinan",
    description: "Governance footprints, technical community initiatives, keynote symposia, and committee leadership.",
    descriptionId: "Jejak kepengurusan organisasi, inisiatif komunitas teknologi, dan kepanitiaan.",
    href: "/activities",
    iconName: "Users",
    buttonText: "View Activities",
    buttonTextId: "Lihat Aktivitas",
    glowColor: "rgba(168, 85, 247, 0.25)",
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

export function ModularExploreGrid({ cards }: ModularExploreGridProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  const displayCards = cards && cards.length > 0 ? cards : DEFAULT_CARDS;

  return (
    <section
      id="explore"
      className="relative z-20 w-full py-16 sm:py-24 bg-white dark:bg-[#0b0f17] scroll-mt-20"
    >
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <ScrollReveal direction="up" distance={20} delay={0}>
          <div className="flex flex-col items-center text-center mb-12">
            <h2 className="font-geist text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              <T k="explore.title" fallback="Explore the Multidisciplinary Portfolio" />
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayCards.map((card, idx) => {
            const Icon = resolveCardIcon(card.iconName);
            const title = isId && card.titleId ? card.titleId : card.title;
            const desc = isId && card.descriptionId ? card.descriptionId : card.description;
            const btnText = isId && card.buttonTextId ? card.buttonTextId : card.buttonText || "Explore";
            const badge = isId && card.badgeTextId ? card.badgeTextId : card.badgeText;
            const glow = card.glowColor || "rgba(14, 165, 233, 0.25)";

            return (
              <ScrollReveal
                key={card.id || idx}
                direction="up"
                distance={26}
                delay={idx * 60}
                className="h-full"
              >
                <Card3D
                  href={card.href}
                  glowColor={glow}
                  className="p-6 rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-sky-500/60 transition-colors duration-300 group flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        style={{ transform: "translateZ(26px)" }}
                        className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 group-hover:scale-105 transition-transform"
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      {badge && (
                        <span
                          style={{ transform: "translateZ(18px)" }}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                        >
                          {badge}
                        </span>
                      )}
                    </div>

                    <h3
                      style={{ transform: "translateZ(20px)" }}
                      className="font-geist text-lg font-semibold text-zinc-900 dark:text-white mb-2"
                    >
                      {title}
                    </h3>

                    <p
                      style={{ transform: "translateZ(14px)" }}
                      className="text-xs text-zinc-600 dark:text-[#A8A29E] leading-relaxed font-light"
                    >
                      {desc}
                    </p>
                  </div>

                  <div
                    style={{ transform: "translateZ(22px)" }}
                    className="mt-6 flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 group-hover:underline underline-offset-4"
                  >
                    <span>{btnText}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Card3D>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { CheckCircle2, Cpu } from "lucide-react";
import {
  DEFAULT_PILLARS,
  PILLAR_COLORS,
  PILLAR_ICONS,
} from "./constants";

export interface CapabilityPillarItem {
  iconName?: string | null;
  title: string;
  description: string;
  specs: string;
}

export interface AboutPillarsGridProps {
  dbPillars?: CapabilityPillarItem[];
}

export function AboutPillarsGrid({ dbPillars = [] }: AboutPillarsGridProps) {
  const pillars =
    dbPillars.length > 0
      ? dbPillars.map((p, idx) => ({
          icon: (p.iconName && PILLAR_ICONS[p.iconName]) || Cpu,
          title: p.title,
          color: PILLAR_COLORS[idx % PILLAR_COLORS.length],
          description: p.description,
          specs: p.specs.split(",").map((s) => s.trim()),
        }))
      : DEFAULT_PILLARS;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-16">
      {pillars.map((pillar, idx) => {
        const Icon = pillar.icon;
        return (
          <ScrollReveal
            key={idx}
            direction="up"
            distance={24}
            delay={idx * 110}
            className="h-full"
          >
            <div className="p-6 sm:p-8 rounded-2xl bg-white/80 dark:bg-[#1C1917]/75 backdrop-blur-md border border-stone-200/80 dark:border-[#2E2A27] shadow-sm hover:border-[#C29B72]/50 transition-all duration-300 flex flex-col justify-between h-full">
              <div>
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center border ${pillar.color} mb-5`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-geist text-lg sm:text-xl font-semibold text-[#1e1b19] dark:text-[#F5F2EB] mb-2">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed font-light mb-6">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-4 border-t border-stone-200/70 dark:border-[#2E2A27] flex flex-wrap gap-2">
                {pillar.specs.map((spec, sIdx) => (
                  <span
                    key={sIdx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-100 dark:bg-[#141211] border border-stone-200/60 dark:border-[#2E2A27] text-[11px] font-sans font-medium text-stone-700 dark:text-stone-300"
                  >
                    <CheckCircle2 className="w-3 h-3 text-[#8f663c] dark:text-[#e9bf93]" />
                    <span>{spec}</span>
                  </span>
                ))}
              </div>
            </div>
          </ScrollReveal>
        );
      })}
    </div>
  );
}

"use client";

import { ScrollReveal } from "@/components/ui/ScrollReveal";
import dynamic from "next/dynamic";

const GitHubContributionHeatmap = dynamic(
  () =>
    import("@/components/portfolio/GitHubContributionHeatmap").then(
      (m) => m.GitHubContributionHeatmap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-44 rounded-2xl bg-zinc-100/60 dark:bg-zinc-900/40 animate-pulse border border-zinc-200/60 dark:border-zinc-800/60 flex items-center justify-center">
        <span className="text-xs text-zinc-400 font-mono">Syncing Telemetry...</span>
      </div>
    ),
  }
);
import { T } from "@/context/LanguageContext";

export interface TelemetrySectionProps {
  githubUsername?: string | null;
  discordUserId?: string | null;
  wakatimeUser?: string | null;
}

export function TelemetrySection({
  githubUsername,
  discordUserId,
  wakatimeUser,
}: TelemetrySectionProps) {
  return (
    <section className="relative z-20 w-full py-16 sm:py-20 bg-white dark:bg-[#0b0f17] border-b border-slate-200 dark:border-slate-800">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <ScrollReveal direction="up" distance={20} delay={0}>
          <div className="flex flex-col items-center text-center mb-8">
            <span className="font-geist font-semibold text-xs text-sky-600 dark:text-sky-400 font-mono uppercase tracking-widest block mb-3">
              <T k="telemetry.tag" fallback="CODE TELEMETRY & GITHUB REPOSITORY ACTIVITY" />
            </span>
            <h2 className="font-geist text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              <T k="telemetry.title" fallback="Live Engineering Rhythm & Contributions" />
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-slate-400 max-w-xl mt-2 font-light">
              <T k="telemetry.desc" fallback="365-day code contribution metrics synchronized directly from GitHub profile and live coding telemetry." />
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal direction="up" distance={24} delay={100}>
          <GitHubContributionHeatmap
            username={githubUsername || "DevanR7"}
            discordUserId={discordUserId || null}
            wakatimeUser={wakatimeUser || null}
          />
        </ScrollReveal>
      </div>
    </section>
  );
}

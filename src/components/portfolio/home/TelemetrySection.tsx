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
}

export function TelemetrySection({ githubUsername, discordUserId }: TelemetrySectionProps) {
  return (
    <section className="relative z-20 w-full py-16 sm:py-20 bg-[#fcfaf6] dark:bg-[#141211] border-b border-zinc-200/80 dark:border-[#2E2A27]">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <ScrollReveal direction="up" distance={20} delay={0}>
          <div className="flex flex-col items-center text-center mb-8">
            <span className="font-geist font-semibold text-xs text-[#C29B72] dark:text-[#e9bf93] uppercase tracking-widest block mb-3">
              <T k="telemetry.tag" fallback="CODE TELEMETRY & GITHUB REPOSITORY ACTIVITY" />
            </span>
            <h2 className="font-geist text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              <T k="telemetry.title" fallback="Live Engineering Rhythm & Contributions" />
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-[#A8A29E] max-w-xl mt-2 font-light">
              <T k="telemetry.desc" fallback="365-day code contribution metrics synchronized directly from GitHub profile and live coding telemetry." />
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal direction="up" distance={24} delay={100}>
          <GitHubContributionHeatmap
            username={githubUsername || "DevanR7"}
            discordUserId={discordUserId || null}
          />
        </ScrollReveal>
      </div>
    </section>
  );
}

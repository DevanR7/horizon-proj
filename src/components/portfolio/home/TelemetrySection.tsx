"use client";

import { GsapReveal, GsapMaskReveal } from "@/components/ui/GsapReveal";
import dynamic from "next/dynamic";
import { useLanguage, T } from "@/context/LanguageContext";

const GitHubContributionHeatmap = dynamic(
  () =>
    import("@/components/portfolio/GitHubContributionHeatmap").then(
      (m) => m.GitHubContributionHeatmap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-56 rounded-2xl bg-mono-surface border border-mono-border-subtle animate-pulse flex items-center justify-center">
        <span className="text-xs text-slate-600 dark:text-slate-400 font-sans">
          Loading GitHub Activity...
        </span>
      </div>
    ),
  }
);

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
  const { language } = useLanguage();
  const isId = language === "id";

  return (
    <section
      aria-labelledby="github-activity-heading"
      className="relative z-20 w-full py-16 sm:py-22 bg-mono-canvas"
    >
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <GsapMaskReveal delay={0} duration={0.7}>
              <h2
                id="github-activity-heading"
                className="font-geist text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
              >
                <T
                  k="telemetry.title"
                  fallback={
                    isId ? "Aktivitas & Kontribusi GitHub" : "GitHub Activity & Contributions"
                  }
                />
              </h2>
            </GsapMaskReveal>
            <GsapReveal delay={0.07} yOffset={14} duration={0.6}>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mt-2">
                <T
                  k="telemetry.desc"
                  fallback="365-day code contribution metrics synchronized directly from GitHub profile."
                />
              </p>
            </GsapReveal>
          </div>
        </div>

        <GsapReveal delay={0.12} yOffset={18} duration={0.68}>
          <GitHubContributionHeatmap
            username={githubUsername || "DevanR7"}
            discordUserId={discordUserId || null}
            wakatimeUser={wakatimeUser || null}
          />
        </GsapReveal>
      </div>
    </section>
  );
}

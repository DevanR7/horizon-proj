import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function AboutLoading() {
  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 space-y-16 sm:space-y-24 font-sans select-none animate-fadeIn">
        {/* 1. Signature Profile Hero Skeleton */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Portrait Photo Skeleton (5 cols on lg) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 shadow-xl p-3">
              <LoadingSkeleton variant="rounded" className="w-full h-full rounded-2xl" />
            </div>
          </div>

          {/* Narrative & Profile Details (7 cols on lg) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Role / Availability Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <LoadingSkeleton className="h-6 w-32 rounded-full" />
              <LoadingSkeleton className="h-6 w-44 rounded-full" />
              <LoadingSkeleton className="h-6 w-28 rounded-full" />
            </div>

            {/* Name Headline */}
            <div className="space-y-2">
              <LoadingSkeleton className="h-10 sm:h-14 w-4/5 max-w-xl" />
              <LoadingSkeleton className="h-5 sm:h-6 w-2/3 max-w-md text-sky-600" />
            </div>

            {/* Bio Paragraphs */}
            <div className="space-y-3 pt-2">
              <LoadingSkeleton className="h-4 w-full" />
              <LoadingSkeleton className="h-4 w-full" />
              <LoadingSkeleton className="h-4 w-5/6" />
              <LoadingSkeleton className="h-4 w-4/5" />
            </div>

            {/* Ethos Quote Card */}
            <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <LoadingSkeleton className="h-3.5 w-32" />
              <LoadingSkeleton className="h-4 w-full italic" />
              <LoadingSkeleton className="h-4 w-3/4 italic" />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <LoadingSkeleton className="h-11 w-40 rounded-xl" />
              <LoadingSkeleton className="h-11 w-36 rounded-xl" />
            </div>
          </div>
        </section>

        {/* 2. Key Production Impact Metrics Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-6 rounded-3xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-2 text-center flex flex-col items-center"
            >
              <LoadingSkeleton className="h-9 sm:h-12 w-28 rounded-xl" />
              <LoadingSkeleton className="h-4 w-36" />
              <LoadingSkeleton className="h-3 w-48 max-w-full" />
            </div>
          ))}
        </section>

        {/* 3. 4 Multidisciplinary Engineering Pillars */}
        <section className="space-y-8">
          <div className="space-y-3 text-center sm:text-left">
            <LoadingSkeleton className="h-3.5 w-36" />
            <LoadingSkeleton className="h-8 sm:h-10 w-2/3 max-w-lg" />
            <LoadingSkeleton className="h-4 w-full max-w-2xl" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="p-7 sm:p-8 rounded-3xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center gap-3.5">
                  <LoadingSkeleton variant="rounded" className="w-12 h-12 rounded-2xl" />
                  <div className="space-y-1.5 flex-1">
                    <LoadingSkeleton className="h-5 w-3/4" />
                    <LoadingSkeleton className="h-3 w-1/3" />
                  </div>
                </div>
                <LoadingSkeleton className="h-4 w-full" />
                <LoadingSkeleton className="h-4 w-5/6" />
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                  <LoadingSkeleton className="h-5 w-20 rounded-md" />
                  <LoadingSkeleton className="h-5 w-24 rounded-md" />
                  <LoadingSkeleton className="h-5 w-28 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Production-Tested Tech Stack Section */}
        <section className="space-y-8">
          <div className="space-y-3 text-center sm:text-left">
            <LoadingSkeleton className="h-3.5 w-32" />
            <LoadingSkeleton className="h-8 sm:h-10 w-2/3 max-w-lg" />
            <LoadingSkeleton className="h-4 w-full max-w-xl" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3"
              >
                <LoadingSkeleton variant="rounded" className="w-10 h-10 rounded-xl shrink-0" />
                <div className="space-y-1 flex-1 min-w-0">
                  <LoadingSkeleton className="h-4 w-24" />
                  <LoadingSkeleton className="h-2 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Client & Partner Collaborations Strip */}
        <section className="p-8 rounded-3xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/60 dark:border-slate-800">
            <LoadingSkeleton className="h-5 w-48" />
            <LoadingSkeleton className="h-3.5 w-32" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 items-center">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex justify-center p-3">
                <LoadingSkeleton className="h-10 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </PortfolioShell>
  );
}

import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProjectDetailLoading() {
  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 select-none animate-fadeIn font-sans">
        {/* 1. Back to Projects & Share Navigation */}
        <div className="mb-6 sm:mb-8 flex items-center justify-between">
          <LoadingSkeleton className="h-8 w-48 rounded-full" />
          <LoadingSkeleton className="h-8 w-24 rounded-full" />
        </div>

        {/* 2. Hero Header Area */}
        <header className="mb-8 sm:mb-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <LoadingSkeleton className="h-6 w-36 rounded-full" />
            <LoadingSkeleton className="h-6 w-28 rounded-full" />
          </div>

          <div className="space-y-2">
            <LoadingSkeleton className="h-10 sm:h-14 w-4/5 max-w-2xl" />
            <LoadingSkeleton className="h-4 sm:h-5 w-full max-w-3xl" />
            <LoadingSkeleton className="h-4 sm:h-5 w-2/3 max-w-xl" />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <LoadingSkeleton className="h-11 w-44 rounded-xl" />
            <LoadingSkeleton className="h-11 w-40 rounded-xl" />
          </div>
        </header>

        {/* 3. Media Preview Box (Aspect Video) */}
        <section className="mb-10 space-y-3">
          <div className="rounded-3xl overflow-hidden aspect-video bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 shadow-md">
            <LoadingSkeleton variant="rounded" className="w-full h-full rounded-none" />
          </div>

          {/* Thumbnail Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {[1, 2, 3, 4].map((i) => (
              <LoadingSkeleton key={i} className="w-24 h-16 rounded-xl shrink-0" />
            ))}
          </div>
        </section>

        {/* 4. Architecture Narrative & Technical Breakdown (2 Columns) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          {/* Main Narrative Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-4">
              <LoadingSkeleton className="h-5 w-48 rounded-md" />
              <div className="space-y-3 pt-2">
                <LoadingSkeleton className="h-4 w-full" />
                <LoadingSkeleton className="h-4 w-full" />
                <LoadingSkeleton className="h-4 w-5/6" />
                <LoadingSkeleton className="h-4 w-4/5" />
              </div>
              <div className="space-y-3 pt-4 border-t border-slate-200/60 dark:border-slate-800">
                <LoadingSkeleton className="h-4 w-full" />
                <LoadingSkeleton className="h-4 w-11/12" />
                <LoadingSkeleton className="h-4 w-3/4" />
              </div>
            </div>
          </div>

          {/* Sidebar Column (4 cols) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Tech Stack Matrix Card */}
            <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-4">
              <LoadingSkeleton className="h-4 w-32 rounded-md" />
              <div className="flex flex-wrap gap-2 pt-1">
                <LoadingSkeleton className="h-7 w-20 rounded-xl" />
                <LoadingSkeleton className="h-7 w-24 rounded-xl" />
                <LoadingSkeleton className="h-7 w-16 rounded-xl" />
                <LoadingSkeleton className="h-7 w-28 rounded-xl" />
                <LoadingSkeleton className="h-7 w-20 rounded-xl" />
              </div>
            </div>

            {/* Architecture Highlight Card */}
            <div className="p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <LoadingSkeleton className="h-4 w-36 rounded-md" />
              <LoadingSkeleton className="h-8 w-28 rounded-lg" />
              <LoadingSkeleton className="h-3.5 w-full" />
            </div>
          </aside>
        </section>
      </div>
    </PortfolioShell>
  );
}

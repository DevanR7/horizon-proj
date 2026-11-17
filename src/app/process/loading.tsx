import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProcessLoading() {
  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 font-sans">
        {/* Header Skeleton */}
        <div className="mb-8 sm:mb-12 space-y-3">
          <LoadingSkeleton className="h-3 w-32" />
          <LoadingSkeleton className="h-9 sm:h-12 w-3/4 max-w-xl" />
          <LoadingSkeleton className="h-4 w-full max-w-2xl" />
        </div>

        {/* Tab Navigation Skeleton */}
        <div className="flex items-center gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-3 mb-8 sm:mb-12">
          <LoadingSkeleton className="h-6 w-24 rounded-full" />
          <LoadingSkeleton className="h-6 w-28 rounded-full" />
          <LoadingSkeleton className="h-6 w-28 rounded-full" />
          <LoadingSkeleton className="h-6 w-32 rounded-full" />
          <LoadingSkeleton className="h-6 w-32 rounded-full" />
        </div>

        {/* 2-Column Grid of 4 Roadmap Phase Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-3xl p-7 sm:p-8 bg-white/60 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 space-y-5"
            >
              <div className="flex items-center justify-between">
                <LoadingSkeleton className="h-8 w-12" />
                <LoadingSkeleton className="h-4 w-28" />
              </div>
              <div className="flex items-center gap-3">
                <LoadingSkeleton variant="rounded" className="w-10 h-10 rounded-xl" />
                <LoadingSkeleton className="h-6 w-1/2" />
              </div>
              <LoadingSkeleton className="h-4 w-full" />
              <LoadingSkeleton className="h-4 w-4/5" />
              <div className="flex gap-2 pt-2">
                <LoadingSkeleton className="h-5 w-16 rounded-md" />
                <LoadingSkeleton className="h-5 w-20 rounded-md" />
                <LoadingSkeleton className="h-5 w-16 rounded-md" />
              </div>
              <div className="pt-5 border-t border-slate-200/50 dark:border-slate-800 flex items-center justify-between">
                <LoadingSkeleton className="h-4 w-40" />
                <LoadingSkeleton className="h-4 w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortfolioShell>
  );
}


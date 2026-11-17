import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProjectsLoading() {
  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 font-sans">
        {/* Header Showcase Section Skeleton */}
        <div className="mb-8 sm:mb-12 space-y-3">
          <LoadingSkeleton className="h-3.5 w-36" />
          <LoadingSkeleton className="h-9 sm:h-12 w-3/4 max-w-xl" />
          <LoadingSkeleton className="h-4 w-full max-w-2xl" />
        </div>

        {/* Filter Toolbar Skeleton */}
        <div className="space-y-4 mb-8 sm:mb-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-3 overflow-x-auto py-1">
              <LoadingSkeleton className="h-7 w-20 rounded-full" />
              <LoadingSkeleton className="h-7 w-28 rounded-full" />
              <LoadingSkeleton className="h-7 w-28 rounded-full" />
              <LoadingSkeleton className="h-7 w-32 rounded-full" />
            </div>
            <div className="flex items-center gap-3">
              <LoadingSkeleton className="h-9 w-48 rounded-full" />
              <LoadingSkeleton className="h-9 w-20 rounded-full" />
            </div>
          </div>
        </div>

        {/* 3-Column Grid of Project Card Skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-3xl overflow-hidden bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between"
            >
              <div>
                {/* Image Aspect Box Skeleton */}
                <LoadingSkeleton variant="rounded" className="w-full aspect-video rounded-none" />
                <div className="p-6 space-y-3">
                  <LoadingSkeleton className="h-6 w-3/4" />
                  <LoadingSkeleton className="h-3.5 w-full" />
                  <LoadingSkeleton className="h-3.5 w-4/5" />
                </div>
              </div>
              <div className="p-6 pt-0">
                <div className="flex gap-2 mb-4 pt-3 border-t border-slate-200/60 dark:border-slate-800">
                  <LoadingSkeleton className="h-4 w-14 rounded-full" />
                  <LoadingSkeleton className="h-4 w-16 rounded-full" />
                  <LoadingSkeleton className="h-4 w-12 rounded-full" />
                </div>
                <div className="flex items-center justify-between">
                  <LoadingSkeleton className="h-8 w-24 rounded-xl" />
                  <LoadingSkeleton className="h-4 w-16" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortfolioShell>
  );
}

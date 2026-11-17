import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProjectDetailLoading() {
  return (
    <PortfolioShell showGradientWaves={true}>
      <div className="w-full max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 font-sans">
        {/* Back Link Skeleton */}
        <div className="mb-6 sm:mb-8 flex items-center justify-between">
          <LoadingSkeleton className="h-8 w-44 rounded-full" />
          <LoadingSkeleton className="h-8 w-24 rounded-full" />
        </div>

        {/* Header Skeleton */}
        <div className="mb-8 sm:mb-10 space-y-4">
          <div className="flex gap-2.5">
            <LoadingSkeleton className="h-6 w-28 rounded-full" />
            <LoadingSkeleton className="h-6 w-32 rounded-full" />
          </div>
          <LoadingSkeleton className="h-10 sm:h-14 w-3/4 max-w-2xl" />
          <LoadingSkeleton className="h-4 w-full max-w-3xl" />
          <LoadingSkeleton className="h-4 w-2/3 max-w-xl" />
          <div className="flex gap-3 pt-2">
            <LoadingSkeleton className="h-10 w-36 rounded-xl" />
            <LoadingSkeleton className="h-10 w-36 rounded-xl" />
          </div>
        </div>

        {/* Media Box Skeleton */}
        <div className="mb-10 space-y-3">
          <LoadingSkeleton
            variant="rounded"
            className="w-full aspect-video rounded-3xl"
          />
        </div>

        {/* Two-Column Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-4">
            <LoadingSkeleton className="h-5 w-40" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-full" />
            <LoadingSkeleton className="h-4 w-5/6" />
            <LoadingSkeleton className="h-4 w-3/4" />
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-3xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <LoadingSkeleton className="h-4 w-32" />
              <div className="flex flex-wrap gap-2">
                <LoadingSkeleton className="h-6 w-16 rounded-xl" />
                <LoadingSkeleton className="h-6 w-20 rounded-xl" />
                <LoadingSkeleton className="h-6 w-14 rounded-xl" />
                <LoadingSkeleton className="h-6 w-18 rounded-xl" />
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/20 space-y-3">
              <LoadingSkeleton className="h-4 w-40 mx-auto" />
              <LoadingSkeleton className="h-3 w-48 mx-auto" />
              <LoadingSkeleton className="h-9 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </PortfolioShell>
  );
}

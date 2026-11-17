import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ActivitiesLoading() {
  return (
    <PortfolioShell showScanner={false} themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 flex flex-col gap-8 sm:gap-10 font-sans text-mono-text-primary">
        {/* Editorial Header Skeleton */}
        <div className="flex flex-col gap-3 max-w-4xl">
          <LoadingSkeleton className="h-4 w-44 rounded" />
          <LoadingSkeleton className="h-9 sm:h-12 w-3/4 max-w-xl rounded-xl" />
          <LoadingSkeleton className="h-4 w-full max-w-2xl rounded-md" />
          <LoadingSkeleton className="h-4 w-4/5 max-w-xl rounded-md" />
        </div>

        {/* Filter Bar Skeleton */}
        <div className="flex flex-col gap-4 p-4 sm:p-5 rounded-2xl bg-mono-surface border border-mono-border-subtle">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <LoadingSkeleton className="h-10 flex-1 rounded-xl" />
            <div className="flex items-center gap-2.5 self-end lg:self-auto shrink-0">
              <LoadingSkeleton className="h-10 w-36 rounded-xl" />
              <LoadingSkeleton className="h-10 w-28 rounded-xl" />
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-mono-border-subtle/80">
            <LoadingSkeleton className="h-8 w-28 rounded-lg shrink-0" />
            <LoadingSkeleton className="h-8 w-36 rounded-lg shrink-0" />
            <LoadingSkeleton className="h-8 w-32 rounded-lg shrink-0" />
            <LoadingSkeleton className="h-8 w-40 rounded-lg shrink-0" />
          </div>
        </div>

        {/* Spotlight Featured Skeleton */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-mono-border-subtle">
            <LoadingSkeleton className="h-6 w-52 rounded" />
            <LoadingSkeleton className="h-4 w-24 rounded" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="p-6 sm:p-7 bg-mono-surface border border-mono-border-subtle rounded-xl flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div className="flex justify-between items-center">
                    <LoadingSkeleton className="h-6 w-24 rounded" />
                    <LoadingSkeleton className="h-5 w-20 rounded" />
                  </div>
                  <LoadingSkeleton className="h-7 w-3/4 rounded-md" />
                  <LoadingSkeleton className="h-4 w-1/2 rounded" />
                  <div className="space-y-2 pt-2 border-t border-mono-border-subtle">
                    <LoadingSkeleton className="h-3.5 w-full rounded" />
                    <LoadingSkeleton className="h-3.5 w-4/5 rounded" />
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    <LoadingSkeleton className="h-5 w-16 rounded" />
                    <LoadingSkeleton className="h-5 w-20 rounded" />
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4 mt-4 border-t border-mono-border-subtle">
                  <LoadingSkeleton className="h-4 w-28 rounded" />
                  <LoadingSkeleton className="h-4 w-14 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Section Skeleton */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between pb-3 border-b border-mono-border-subtle">
            <LoadingSkeleton className="h-6 w-60 rounded" />
            <LoadingSkeleton className="h-4 w-20 rounded" />
          </div>
          <div className="space-y-6 sm:space-y-8 pl-8 sm:pl-10 relative">
            <div
              aria-hidden="true"
              className="absolute left-3.5 sm:left-4.5 top-2 bottom-4 w-0.5 bg-mono-border-subtle/50 pointer-events-none"
            />
            {[1, 2, 3].map((i) => (
              <div key={i} className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -left-[32px] sm:-left-[40px] top-6 w-4 h-4 rounded-full bg-mono-canvas border-2 border-mono-border-subtle"
                />
                <div className="p-5 sm:p-6 rounded-2xl bg-mono-surface border border-mono-border-subtle space-y-3">
                  <div className="flex justify-between items-center">
                    <LoadingSkeleton className="h-5 w-28 rounded-md" />
                    <LoadingSkeleton className="h-5 w-24 rounded-md" />
                  </div>
                  <LoadingSkeleton className="h-6 w-2/3 rounded-md" />
                  <LoadingSkeleton className="h-4 w-1/3 rounded" />
                  <div className="space-y-2 pt-2">
                    <LoadingSkeleton className="h-3.5 w-full rounded" />
                    <LoadingSkeleton className="h-3.5 w-5/6 rounded" />
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-mono-border-subtle">
                    <LoadingSkeleton className="h-5 w-24 rounded" />
                    <LoadingSkeleton className="h-4 w-16 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortfolioShell>
  );
}


import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ExperienceLoading() {
  return (
    <PortfolioShell showScanner={false} themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 flex flex-col font-sans">
        {/* Top Editorial Header Skeleton */}
        <section className="flex flex-col gap-5 sm:gap-6 mb-7 sm:mb-9">
          <div className="flex flex-col gap-3 max-w-3xl">
            <LoadingSkeleton className="h-8 sm:h-10 w-64 rounded-xl" />
            <LoadingSkeleton className="h-4 w-full max-w-2xl" />
            <LoadingSkeleton className="h-4 w-3/4 max-w-xl" />
          </div>

          {/* 4-Stat Row Metrics Strip Skeleton */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-mono-surface/85 rounded-2xl border border-mono-border-subtle">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex flex-col gap-1.5 p-3 sm:p-3.5 rounded-xl bg-mono-surface-muted/80 border border-mono-border-subtle/80"
              >
                <LoadingSkeleton className="h-7 w-16 rounded-md" />
                <LoadingSkeleton className="h-3 w-32 rounded-md" />
              </div>
            ))}
          </div>
        </section>

        {/* Filter Toolbar Skeleton */}
        <div className="py-3 mb-8 border-b border-mono-border-subtle flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              <LoadingSkeleton className="h-8 w-20 rounded-full" />
              <LoadingSkeleton className="h-8 w-36 rounded-full" />
              <LoadingSkeleton className="h-8 w-32 rounded-full" />
              <LoadingSkeleton className="h-8 w-28 rounded-full" />
            </div>
            <LoadingSkeleton className="h-8 w-28 rounded-full self-end sm:self-auto" />
          </div>
          <div className="flex flex-col md:flex-row md:items-center gap-3 pt-1">
            <LoadingSkeleton className="h-9 flex-1 min-w-[220px] rounded-xl" />
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {[1, 2, 3, 4, 5].map((i) => (
                <LoadingSkeleton key={i} className="h-7 w-20 rounded-lg shrink-0" />
              ))}
            </div>
          </div>
        </div>

        {/* Timeline Entries Skeleton */}
        <div className="flex flex-col gap-6 sm:gap-8 relative pl-8 sm:pl-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="relative">
              {/* Spine line skeleton segment */}
              {i < 3 && (
                <div
                  aria-hidden="true"
                  className="absolute -left-[32px] sm:-left-[40px] top-7 bottom-[-24px] sm:bottom-[-32px] w-[32px] sm:w-[40px] flex justify-center pointer-events-none"
                >
                  <div className="w-[2px] h-full bg-mono-border-subtle/50" />
                </div>
              )}

              {/* Bullet node skeleton */}
              <div
                aria-hidden="true"
                className="absolute -left-[32px] sm:-left-[40px] top-7 w-[32px] sm:w-[40px] flex items-center justify-center pointer-events-none"
              >
                <div className="w-4 h-4 rounded-full bg-mono-canvas border-2 border-mono-border-subtle flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-mono-text-muted" />
                </div>
              </div>

              {/* Card skeleton */}
              <div className="p-5 sm:p-6 lg:p-7 bg-mono-surface/85 rounded-2xl border border-mono-border-subtle">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7">
                  <div className="md:col-span-4 flex flex-col gap-2">
                    <LoadingSkeleton className="h-3 w-28 rounded-md" />
                    <LoadingSkeleton className="h-5 w-48 rounded-md" />
                    <LoadingSkeleton className="h-3 w-36 rounded-md" />
                    <div className="flex gap-1.5 mt-2">
                      <LoadingSkeleton className="h-4 w-14 rounded-md" />
                      <LoadingSkeleton className="h-4 w-16 rounded-md" />
                    </div>
                  </div>
                  <div className="md:col-span-8 flex flex-col gap-3">
                    <LoadingSkeleton className="h-6 w-56 rounded-md" />
                    <LoadingSkeleton className="h-3.5 w-full rounded-md" />
                    <LoadingSkeleton className="h-3.5 w-5/6 rounded-md" />
                    <LoadingSkeleton className="h-3.5 w-4/6 rounded-md" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortfolioShell>
  );
}


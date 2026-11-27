import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ContactLoading() {
  return (
    <PortfolioShell showParticles={true} showScanner={false} themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-14 font-sans">
        {/* Hero Header Skeleton */}
        <div className="flex flex-col gap-4 max-w-4xl mb-10 sm:mb-12">
          <LoadingSkeleton className="h-4 w-48 rounded-full" />
          <LoadingSkeleton className="h-10 sm:h-14 w-5/6 max-w-2xl rounded-xl" />
          <LoadingSkeleton className="h-4 w-full max-w-3xl rounded-md" />
        </div>

        {/* 2-Column Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start w-full">
          {/* Left Column: Hairline Directory Skeleton */}
          <div className="lg:col-span-5 flex flex-col gap-8 w-full">
            <div className="space-y-2">
              <LoadingSkeleton className="h-6 w-52 rounded-lg" />
              <LoadingSkeleton className="h-4 w-full rounded" />
            </div>
            <div className="border-y border-mono-border-subtle/80 divide-y divide-mono-border-subtle/80">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <LoadingSkeleton className="w-4 h-4 rounded" />
                    <div className="space-y-1.5">
                      <LoadingSkeleton className="h-2.5 w-20 rounded" />
                      <LoadingSkeleton className="h-4 w-44 rounded" />
                    </div>
                  </div>
                  <LoadingSkeleton className="h-6 w-12 rounded" />
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Single Focused Form Surface Skeleton */}
          <div className="lg:col-span-7 bg-mono-surface/90 border border-mono-border-subtle p-6 sm:p-8 rounded-2xl flex flex-col gap-6 w-full">
            <div className="space-y-2 pb-5 border-b border-mono-border-subtle/80">
              <LoadingSkeleton className="h-3 w-28 rounded" />
              <LoadingSkeleton className="h-7 w-56 rounded-lg" />
              <LoadingSkeleton className="h-4 w-full max-w-md rounded" />
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <LoadingSkeleton key={i} className="h-11 w-36 rounded-full" />
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LoadingSkeleton className="h-11 w-full rounded-xl" />
                <LoadingSkeleton className="h-11 w-full rounded-xl" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <LoadingSkeleton className="h-11 w-full rounded-xl" />
                <LoadingSkeleton className="h-11 w-full rounded-xl" />
              </div>
              <LoadingSkeleton className="h-32 w-full rounded-xl" />
              <div className="flex items-center justify-between pt-3 border-t border-mono-border-subtle/80">
                <LoadingSkeleton className="h-4 w-48 rounded" />
                <LoadingSkeleton className="h-12 w-36 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortfolioShell>
  );
}

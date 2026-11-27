import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ProcessLoading() {
  return (
    <PortfolioShell themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 font-sans">
        {/* Header Skeleton */}
        <div className="mb-8 sm:mb-12 space-y-3">
          <LoadingSkeleton className="h-3 w-32" />
          <LoadingSkeleton className="h-9 sm:h-12 w-3/4 max-w-xl" />
          <LoadingSkeleton className="h-4 w-full max-w-2xl" />
        </div>

        {/* 4 Stage Sections Skeleton */}
        <div className="divide-y divide-slate-200 dark:divide-stone-800 border-t border-slate-200 dark:border-stone-800 mt-12 sm:mt-16">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              <div className="md:col-span-5 space-y-4">
                <LoadingSkeleton className="h-4 w-28" />
                <LoadingSkeleton className="h-8 w-4/5" />
                <LoadingSkeleton className="h-4 w-full" />
                <LoadingSkeleton className="h-4 w-3/4" />
                <div className="pt-4 border-t border-slate-100 dark:border-stone-800/60 space-y-2">
                  <LoadingSkeleton className="h-3 w-36" />
                  <LoadingSkeleton className="h-5 w-48" />
                </div>
              </div>

              <div className="md:col-span-7 space-y-4 md:pl-4">
                <LoadingSkeleton className="h-3 w-40" />
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((j) => (
                    <LoadingSkeleton key={j} className="h-8 w-full rounded-md" />
                  ))}
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-stone-800/60 flex gap-2">
                  <LoadingSkeleton className="h-6 w-20 rounded" />
                  <LoadingSkeleton className="h-6 w-24 rounded" />
                  <LoadingSkeleton className="h-6 w-20 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortfolioShell>
  );
}

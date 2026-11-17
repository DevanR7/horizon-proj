import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function ContactLoading() {
  return (
    <PortfolioShell showScanner={false} themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-14 font-sans">
        {/* Hero Header Skeleton */}
        <div className="flex flex-col gap-3.5 sm:gap-4 max-w-5xl mb-8 sm:mb-12">
          <LoadingSkeleton className="h-9 sm:h-12 w-3/4 max-w-2xl rounded-xl" />
          <LoadingSkeleton className="h-4 w-full max-w-3xl rounded-md" />
          <LoadingSkeleton className="h-4 w-2/3 max-w-xl rounded-md" />
        </div>

        {/* 2-Column Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start w-full">
          {/* Left Column Skeleton (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            {/* SLA Card Skeleton */}
            <div className="bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-6 rounded-xl flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-mono-border-subtle/80">
                <LoadingSkeleton className="h-4 w-40 rounded" />
                <LoadingSkeleton className="h-5 w-24 rounded-full" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle space-y-1.5">
                  <LoadingSkeleton className="h-3 w-16 rounded" />
                  <LoadingSkeleton className="h-5 w-24 rounded" />
                  <LoadingSkeleton className="h-3 w-28 rounded" />
                </div>
                <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle space-y-1.5">
                  <LoadingSkeleton className="h-3 w-16 rounded" />
                  <LoadingSkeleton className="h-5 w-20 rounded" />
                  <LoadingSkeleton className="h-3 w-24 rounded" />
                </div>
              </div>
              <div className="p-3 rounded-lg bg-mono-surface border border-mono-border-subtle space-y-1">
                <LoadingSkeleton className="h-2.5 w-28 rounded" />
                <LoadingSkeleton className="h-4 w-full rounded" />
              </div>
            </div>

            {/* Channels Card Skeleton */}
            <div className="bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-7 rounded-xl flex flex-col gap-4">
              <LoadingSkeleton className="h-5 w-44 rounded" />
              <LoadingSkeleton className="h-3.5 w-full rounded" />
              <div className="space-y-2.5 pt-2 border-t border-mono-border-subtle/80">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-mono-surface border border-mono-border-subtle flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <LoadingSkeleton className="w-10 h-10 rounded-lg" />
                      <div className="space-y-1.5">
                        <LoadingSkeleton className="h-3 w-20 rounded" />
                        <LoadingSkeleton className="h-4 w-36 rounded" />
                      </div>
                    </div>
                    <LoadingSkeleton className="h-8 w-16 rounded-lg" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Form Skeleton (7 cols) */}
          <div className="lg:col-span-7 bg-mono-surface-muted border border-mono-border-subtle p-5 sm:p-8 rounded-xl flex flex-col gap-6 w-full">
            <div className="space-y-2">
              <LoadingSkeleton className="h-7 w-56 rounded-lg" />
              <LoadingSkeleton className="h-4 w-full max-w-md rounded" />
            </div>

            <div className="space-y-4">
              {/* Topic Select */}
              <div className="space-y-1.5">
                <LoadingSkeleton className="h-3.5 w-32 rounded" />
                <LoadingSkeleton className="h-10 w-full rounded-lg" />
              </div>

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <LoadingSkeleton className="h-3.5 w-24 rounded" />
                  <LoadingSkeleton className="h-10 w-full rounded-lg" />
                </div>
                <div className="space-y-1.5">
                  <LoadingSkeleton className="h-3.5 w-28 rounded" />
                  <LoadingSkeleton className="h-10 w-full rounded-lg" />
                </div>
              </div>

              {/* Company & Subject */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <LoadingSkeleton className="h-3.5 w-32 rounded" />
                  <LoadingSkeleton className="h-10 w-full rounded-lg" />
                </div>
                <div className="space-y-1.5">
                  <LoadingSkeleton className="h-3.5 w-28 rounded" />
                  <LoadingSkeleton className="h-10 w-full rounded-lg" />
                </div>
              </div>

              {/* Message Textarea */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <LoadingSkeleton className="h-3.5 w-36 rounded" />
                  <LoadingSkeleton className="h-3.5 w-16 rounded" />
                </div>
                <LoadingSkeleton className="h-32 w-full rounded-lg" />
              </div>

              {/* Submit Row */}
              <div className="flex items-center justify-between pt-2 border-t border-mono-border-subtle/80">
                <LoadingSkeleton className="h-4 w-48 rounded" />
                <LoadingSkeleton className="h-10 w-32 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortfolioShell>
  );
}


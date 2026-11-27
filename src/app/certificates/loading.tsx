import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function CertificatesLoading() {
  return (
    <PortfolioShell showScanner={false} themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-16 flex flex-col gap-8 font-sans text-mono-text-primary">
        {/* Hero Header Skeleton */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 max-w-3xl">
            <LoadingSkeleton className="h-3.5 w-44 rounded" />
            <LoadingSkeleton className="h-10 sm:h-12 w-72 sm:w-96 rounded-xl" />
            <LoadingSkeleton className="h-4 w-full max-w-2xl rounded-md" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-5 border-y border-mono-border-subtle">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <LoadingSkeleton className="h-7 w-14 rounded-md" />
                <LoadingSkeleton className="h-3 w-24 rounded" />
              </div>
            ))}
          </div>
        </section>

        {/* Single-Row Toolbar Skeleton */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 pb-3 border-b border-mono-border-subtle">
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            <LoadingSkeleton className="h-6 w-16 rounded" />
            <LoadingSkeleton className="h-6 w-28 rounded" />
            <LoadingSkeleton className="h-6 w-24 rounded" />
          </div>
          <div className="flex items-center gap-2.5">
            <LoadingSkeleton className="h-10 w-56 rounded-full" />
            <LoadingSkeleton className="h-10 w-24 rounded-full" />
            <LoadingSkeleton className="h-10 w-20 rounded-full" />
          </div>
        </div>

        {/* Credential Archive Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex flex-col justify-between bg-mono-surface border border-mono-border-subtle rounded-2xl p-5 sm:p-6 gap-4"
            >
              <div className="space-y-2">
                <LoadingSkeleton className="h-3.5 w-32 rounded" />
                <LoadingSkeleton className="h-6 w-3/4 rounded-md" />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3.5 border-t border-mono-border-subtle/70">
                <div className="space-y-1">
                  <LoadingSkeleton className="h-3 w-16 rounded" />
                  <LoadingSkeleton className="h-4 w-24 rounded" />
                </div>
                <div className="space-y-1">
                  <LoadingSkeleton className="h-3 w-20 rounded" />
                  <LoadingSkeleton className="h-4 w-28 rounded" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-mono-border-subtle/70">
                <LoadingSkeleton className="h-4 w-24 rounded" />
                <LoadingSkeleton className="h-4 w-28 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortfolioShell>
  );
}

import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { LoadingSkeleton } from "@/components/ui/Loading";

export default function CertificatesLoading() {
  return (
    <PortfolioShell showScanner={false} themeScheme="monochrome">
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 flex flex-col gap-8 sm:gap-10 font-sans text-mono-text-primary">
        {/* Editorial Header Skeleton */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-mono-border-subtle">
          <div className="flex flex-col gap-3 max-w-3xl">
            <LoadingSkeleton className="h-8 sm:h-10 w-64 rounded-xl" />
            <LoadingSkeleton className="h-4 w-full max-w-2xl rounded-md" />
            <LoadingSkeleton className="h-4 w-3/4 max-w-xl rounded-md" />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <LoadingSkeleton className="h-9 w-28 rounded-full" />
            <LoadingSkeleton className="h-9 w-32 rounded-full" />
          </div>
        </section>

        {/* Toolbar Skeleton */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <LoadingSkeleton className="h-10 flex-1 max-w-xl rounded-lg" />
            <div className="flex items-center gap-3 justify-between md:justify-end">
              <LoadingSkeleton className="h-10 w-36 rounded-lg" />
              <LoadingSkeleton className="h-10 w-20 rounded-lg" />
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <LoadingSkeleton className="h-8 w-20 rounded-full shrink-0" />
            <LoadingSkeleton className="h-8 w-36 rounded-full shrink-0" />
            <LoadingSkeleton className="h-8 w-32 rounded-full shrink-0" />
            <LoadingSkeleton className="h-8 w-28 rounded-full shrink-0" />
            <LoadingSkeleton className="h-8 w-28 rounded-full shrink-0" />
          </div>
        </div>

        {/* Grid of Certificate Cards Skeleton (2 cols on md+) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex flex-col justify-between bg-mono-surface border border-mono-border-subtle rounded-xl p-5 sm:p-6"
            >
              <div>
                {/* Top Bar */}
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-mono-border-subtle/60">
                  <div className="flex items-center gap-2">
                    <LoadingSkeleton className="w-6 h-6 rounded-md" />
                    <LoadingSkeleton className="h-4 w-28 rounded-md" />
                  </div>
                  <LoadingSkeleton className="h-6 w-16 rounded" />
                </div>

                {/* Title & Issuer */}
                <div className="flex flex-col gap-2 mb-4">
                  <LoadingSkeleton className="h-3.5 w-32 rounded-md" />
                  <LoadingSkeleton className="h-6 w-3/4 rounded-md" />
                </div>

                {/* Metadata Box */}
                <div className="grid grid-cols-2 gap-2 p-3 mb-4 rounded-lg bg-mono-surface-muted/60 border border-mono-border-subtle/50">
                  <div className="space-y-1">
                    <LoadingSkeleton className="h-2.5 w-16 rounded" />
                    <LoadingSkeleton className="h-4 w-24 rounded" />
                  </div>
                  <div className="space-y-1">
                    <LoadingSkeleton className="h-2.5 w-20 rounded" />
                    <LoadingSkeleton className="h-4 w-28 rounded" />
                  </div>
                </div>

                {/* Skills Tags */}
                <div className="flex gap-1.5 mb-5">
                  <LoadingSkeleton className="h-5 w-16 rounded" />
                  <LoadingSkeleton className="h-5 w-20 rounded" />
                  <LoadingSkeleton className="h-5 w-14 rounded" />
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-mono-border-subtle/70">
                <LoadingSkeleton className="h-4 w-24 rounded" />
                <div className="flex gap-3">
                  <LoadingSkeleton className="h-4 w-16 rounded" />
                  <LoadingSkeleton className="h-4 w-16 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortfolioShell>
  );
}


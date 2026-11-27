"use client";

import { GsapStaggerContainer } from "@/components/ui/GsapReveal";
import { EthosQuote } from "@/components/portfolio/EthosQuote";
import { AnimatedMetrics } from "@/components/portfolio/AnimatedMetrics";
import { useLanguage } from "@/context/LanguageContext";

export interface EthosSectionProps {
  ethosQuote?: string | null;
  ethosQuoteId?: string | null;
  metrics?: any[];
}

export function EthosSection({ ethosQuote, ethosQuoteId, metrics }: EthosSectionProps) {
  const { language } = useLanguage();
  const isId = language === "id";

  return (
    <section
      className="relative z-20 w-full py-16 sm:py-20 bg-mono-canvas"
      id="about"
      aria-label={isId ? "Etos Kerja" : "Work Ethos"}
    >
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="max-w-4xl mx-auto">
          <EthosQuote
            customQuoteEn={ethosQuote}
            customQuoteId={ethosQuoteId}
            align="center"
          />

          {metrics && metrics.length > 0 && (
            <GsapStaggerContainer stagger={0.075} yOffset={16} duration={0.62}>
              <AnimatedMetrics
                metrics={metrics}
                className="justify-center"
                staggerItems={true}
              />
            </GsapStaggerContainer>
          )}
        </div>
      </div>
    </section>
  );
}

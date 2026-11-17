import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { EthosQuote } from "@/components/portfolio/EthosQuote";
import { AnimatedMetrics } from "@/components/portfolio/AnimatedMetrics";
import { T } from "@/context/LanguageContext";

export interface EthosSectionProps {
  ethosQuote?: string | null;
  ethosQuoteId?: string | null;
  metrics?: any[];
}

export function EthosSection({ ethosQuote, ethosQuoteId, metrics }: EthosSectionProps) {
  return (
    <section
      className="relative z-20 w-full py-20 sm:py-24 bg-white dark:bg-[#0b0f17] border-b border-slate-200 dark:border-slate-800"
      id="about"
    >
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 flex flex-col items-center">
        <div className="max-w-4xl text-center w-full">
          <ScrollReveal direction="up" distance={18} delay={0}>
            <span className="font-sans text-xs font-semibold text-sky-600 dark:text-sky-400 font-mono uppercase tracking-widest block mb-4">
              <T k="philosophy.tag" fallback="ARCHITECTURAL ETHOS" />
            </span>
          </ScrollReveal>

          <ScrollReveal direction="up" distance={22} delay={100}>
            <EthosQuote
              customQuoteEn={ethosQuote}
              customQuoteId={ethosQuoteId}
            />
          </ScrollReveal>

          {/* ANIMATED METRICS */}
          {metrics && metrics.length > 0 && (
            <ScrollReveal direction="up" distance={24} delay={200}>
              <AnimatedMetrics metrics={metrics} />
            </ScrollReveal>
          )}
        </div>
      </div>
    </section>
  );
}

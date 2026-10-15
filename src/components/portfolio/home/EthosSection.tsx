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
      className="relative z-20 w-full py-20 sm:py-24 bg-[#fcfaf6] dark:bg-[#141211] border-b border-zinc-200/80 dark:border-[#2E2A27]"
      id="about"
    >
      <div className="max-w-4xl mx-auto px-6 text-center">
        <ScrollReveal direction="up" distance={18} delay={0}>
          <span className="font-sans text-xs font-semibold text-[#C29B72] dark:text-[#e9bf93] uppercase tracking-widest block mb-4">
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
        <ScrollReveal direction="up" distance={24} delay={200}>
          <AnimatedMetrics metrics={metrics && metrics.length > 0 ? metrics : undefined} />
        </ScrollReveal>
      </div>
    </section>
  );
}

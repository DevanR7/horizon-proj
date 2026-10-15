"use client";

import { useLanguage, Trans } from "@/context/LanguageContext";

interface EthosQuoteProps {
  customQuoteEn?: string | null;
  customQuoteId?: string | null;
}

function renderHighlightedText(text: string) {
  const parts = text.split(/(\*[^*]+\*|_[^_]+_)/g);
  return parts.map((part, index) => {
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <span key={index} className="text-zinc-900 dark:text-white font-medium">
          {part.slice(1, -1)}
        </span>
      );
    }
    if (part.startsWith("_") && part.endsWith("_") && part.length > 2) {
      return (
        <span
          key={index}
          className="font-geist text-[#8f663c] dark:text-[#e9bf93] font-medium"
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    return part;
  });
}

export function EthosQuote({ customQuoteEn, customQuoteId }: EthosQuoteProps) {
  const { language } = useLanguage();

  return (
    <Trans
      as="p"
      className="font-sans text-2xl sm:text-3xl md:text-4xl text-[#57534E] dark:text-[#D6D3D1] font-light leading-relaxed max-w-3xl mx-auto"
    >
      {language === "id" ? (
        customQuoteId?.trim() ? (
          <>{renderHighlightedText(customQuoteId.trim())}</>
        ) : customQuoteEn?.trim() ? (
          <>{renderHighlightedText(customQuoteEn.trim())}</>
        ) : (
          <>
            Fokus utama adalah memadukan{" "}
            <span className="text-[#1e1b19] dark:text-[#F5F2EB] font-medium">
              analisis sistem terstruktur
            </span>
            ,{" "}
            <span className="text-[#1e1b19] dark:text-[#F5F2EB] font-medium">
              desain antarmuka intuitif
            </span>
            , dan{" "}
            <span className="font-geist text-[#8f663c] dark:text-[#e9bf93] font-medium">
              strategi pertumbuhan berbasis data
            </span>{" "}
            untuk menciptakan produk yang kokoh dan berdampak nyata.
          </>
        )
      ) : customQuoteEn?.trim() ? (
        <>{renderHighlightedText(customQuoteEn.trim())}</>
      ) : (
        <>
          Focus is on blending{" "}
          <span className="text-[#1e1b19] dark:text-[#F5F2EB] font-medium">
            structured systems analysis
          </span>
          ,{" "}
          <span className="text-[#1e1b19] dark:text-[#F5F2EB] font-medium">
            intuitive creative design
          </span>
          , and{" "}
          <span className="font-geist text-[#8f663c] dark:text-[#e9bf93] font-medium">
            data-driven growth strategy
          </span>{" "}
          to build resilient, high-impact digital products.
        </>
      )}
    </Trans>
  );
}

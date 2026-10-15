import { TechIcon } from "@/components/ui/TechIcons";

export interface TechStackItem {
  label: string;
  iconName?: string | null;
  imageUrl?: string | null;
}

export interface TechTickerRibbonProps {
  items: TechStackItem[];
}

export function TechTickerRibbon({ items }: TechTickerRibbonProps) {
  return (
    <div className="animate-ribbon-enter relative z-20 w-full -mt-6 sm:-mt-10 md:-mt-14">
      <div className="relative w-full overflow-hidden border-y border-zinc-200/80 dark:border-[#2E2A27] bg-white/70 dark:bg-[#141211]/90 backdrop-blur-xl py-3 sm:py-3.5 shadow-sm">
        {/* Subtle luminous accent hairline at the top boundary */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C29B72]/40 to-transparent pointer-events-none" />
        <div
          className="relative w-full overflow-hidden"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          }}
        >
          <div className="animate-ticker-slow flex items-center font-geist font-medium text-xs tracking-wider text-zinc-700 dark:text-[#E7E2D8]">
            {/* Loop Set 1 */}
            <div className="flex items-center shrink-0">
              {items.map((item, idx) => (
                <div
                  key={`tech-1-${idx}`}
                  className="inline-flex items-center gap-2.5 px-5 py-1 text-zinc-700 dark:text-[#E7E2D8] hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors cursor-default select-none group"
                >
                  <TechIcon
                    name={item.iconName}
                    imageUrl={item.imageUrl}
                    className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                  />
                  <span className="font-semibold uppercase text-xs tracking-wider whitespace-nowrap">
                    {item.label}
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700/80 ml-5 select-none font-sans">•</span>
                </div>
              ))}
            </div>

            {/* Loop Set 2 (for seamless infinite ticker) */}
            <div className="flex items-center shrink-0" aria-hidden="true">
              {items.map((item, idx) => (
                <div
                  key={`tech-2-${idx}`}
                  className="inline-flex items-center gap-2.5 px-5 py-1 text-zinc-700 dark:text-[#E7E2D8] hover:text-[#C29B72] dark:hover:text-[#e9bf93] transition-colors cursor-default select-none group"
                >
                  <TechIcon
                    name={item.iconName}
                    imageUrl={item.imageUrl}
                    className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                  />
                  <span className="font-semibold uppercase text-xs tracking-wider whitespace-nowrap">
                    {item.label}
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700/80 ml-5 select-none font-sans">•</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

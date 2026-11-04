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
      <div className="relative w-full overflow-hidden border-y border-zinc-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl py-3 sm:py-3.5 shadow-sm">
        {/* Subtle luminous accent hairline at the top boundary */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-500/35 to-transparent pointer-events-none" />
        <div
          className="relative w-full overflow-hidden"
          style={{
            maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          }}
        >
          <div className="animate-ticker-slow flex items-center font-geist font-medium text-xs tracking-wider text-zinc-700 dark:text-slate-200">
            {/* Loop Set 1 */}
            <div className="flex items-center shrink-0">
              {items.map((item, idx) => (
                <div
                  key={`tech-1-${idx}`}
                  className="inline-flex items-center gap-2.5 px-5 py-1 text-zinc-700 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-default select-none group"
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
                  className="inline-flex items-center gap-2.5 px-5 py-1 text-zinc-700 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-default select-none group"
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

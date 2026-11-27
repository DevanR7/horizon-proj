"use client";

import BlurText from "@/components/ui/BlurText";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface HeroGreetingProps {
  name: string;
  className?: string;
}

export function HeroGreeting({ name, className }: HeroGreetingProps) {
  const { t, language } = useLanguage();
  const firstName = name.split(" ")[0] || "Devan";
  const greetingText = `${t.hero.greeting} ${firstName}`;

  return (
    <BlurText
      key={`${language}-${firstName}`}
      as="h1"
      text={greetingText}
      delay={120}
      animateBy="words"
      direction="top"
      animationFrom={{ filter: "blur(3px)", opacity: 0.94, y: 12 }}
      animationTo={[{ filter: "blur(0px)", opacity: 1, y: 0 }]}
      stepDuration={0.32}
      className={cn(
        "justify-center lg:justify-start font-geist text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold tracking-tight text-slate-900 dark:text-white max-w-3xl leading-[1.06]",
        className
      )}
    />
  );
}

"use client";

import BlurText from "@/components/ui/BlurText";
import { useLanguage } from "@/context/LanguageContext";

interface HeroGreetingProps {
  name: string;
}

export function HeroGreeting({ name }: HeroGreetingProps) {
  const { t, language } = useLanguage();
  const firstName = name.split(" ")[0] || "Kaelen";
  const greetingText = `${t.hero.greeting} ${firstName}`;

  return (
    <BlurText
      key={`${language}-${firstName}`}
      text={greetingText}
      delay={150}
      animateBy="words"
      direction="top"
      className="justify-center font-geist text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-zinc-900 dark:text-white max-w-4xl leading-[1.08]"
    />
  );
}

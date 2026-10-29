"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

export function AdminLoginSecurityFooter() {
  const { language } = useLanguage();
  const router = useRouter();
  const [clickCount, setClickCount] = useState(0);
  const isId = language === "id";

  const handleSecretTrigger = () => {
    const next = clickCount + 1;
    if (next >= 5) {
      router.push("/admin/recovery");
    } else {
      setClickCount(next);
      setTimeout(() => setClickCount(0), 2500);
    }
  };

  return (
    <footer className="w-full max-w-4xl flex items-center justify-center gap-2 mt-6 text-zinc-500 dark:text-zinc-400 text-xs z-10 select-none font-sans">
      <span>Horizon</span>
      <button
        type="button"
        onClick={handleSecretTrigger}
        title="Portal Pemulihan Akun"
        className="text-zinc-400 dark:text-zinc-600 hover:text-violet-500 transition-colors cursor-default"
      >
        ·
      </button>
      <span>{isId ? "Panel Portofolio" : "Portfolio Console"}</span>
    </footer>
  );
}

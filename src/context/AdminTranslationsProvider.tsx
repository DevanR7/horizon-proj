"use client";

import React, { useMemo } from "react";
import { useLanguage, LanguageContext } from "@/context/LanguageContext";
import { adminEn } from "@/lib/i18n/locales/admin/en";
import { adminId } from "@/lib/i18n/locales/admin/id";
import { Translations } from "@/lib/i18n/types";

export function AdminTranslationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const parent = useLanguage();

  const value = useMemo(() => {
    const currentAdmin = parent.language === "id" ? adminId : adminEn;
    const mergedT: Translations = {
      ...parent.t,
      admin: currentAdmin,
    };
    return {
      ...parent,
      t: mergedT,
    };
  }, [parent]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export default AdminTranslationsProvider;


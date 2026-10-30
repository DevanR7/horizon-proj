import { Language, Translations, PublicTranslations } from "./types";
import { publicEn } from "./locales/public/en";
import { publicId } from "./locales/public/id";

export type { Language, Translations, PublicTranslations };

/**
 * Public baseline dictionary (ultra lightweight, ~10 KB).
 * Admin dictionary is lazy-provided via AdminTranslationsProvider exclusively under /admin routes.
 */
export const translations: Record<Language, Translations> = {
  en: {
    ...publicEn,
    admin: {} as any,
  },
  id: {
    ...publicId,
    admin: {} as any,
  },
};

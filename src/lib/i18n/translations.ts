import { Language, Translations } from "./types";
import { en } from "./locales/en";
import { id } from "./locales/id";

export type { Language, Translations };

export const translations: Record<Language, Translations> = {
  en,
  id,
};

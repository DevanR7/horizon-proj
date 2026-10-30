import { Translations } from "../types";
import { publicEn } from "./public/en";
import { adminEn } from "./admin/en";

export const en: Translations = {
  ...publicEn,
  admin: adminEn,
};

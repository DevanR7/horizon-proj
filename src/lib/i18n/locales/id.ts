import { Translations } from "../types";
import { publicId } from "./public/id";
import { adminId } from "./admin/id";

export const id: Translations = {
  ...publicId,
  admin: adminId,
};

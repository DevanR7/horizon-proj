export type ValidationType = "text" | "email" | "url" | "number" | "date" | "checkbox";

export interface ValidationRule<T = any> {
  /** Label manusiawi untuk field ini (misal: "Nama Lengkap") */
  label: string;
  /** Wajib diisi (string untuk custom error message) */
  required?: boolean | string;
  /** Khusus checkbox: wajib bernilai true (dicentang) */
  requiredCheckbox?: boolean | string;
  /** Hanya validasi jika kondisi ini terpenuhi (fungsi atau nama field) */
  dependsOn?: ((values: T) => boolean) | string;
  /** Tipe format data */
  type?: ValidationType;
  /** Panjang karakter minimum [min, customMessage?] */
  minLength?: number | [number, string];
  /** Panjang karakter maksimum [max, customMessage?] */
  maxLength?: number | [number, string];
  /** Nilai numerik minimum [min, customMessage?] */
  min?: number | [number, string];
  /** Nilai numerik maksimum [max, customMessage?] */
  max?: number | [number, string];
  /** Regex pattern [pattern, customMessage?] */
  pattern?: RegExp | [RegExp, string];
  /** Custom validation function returning error message string, or null/undefined/true if valid */
  custom?: (value: any, values: T) => string | boolean | null | undefined;
  /** ID tab tempat field ini berada (untuk navigasi otomatis ke tab yang salah) */
  tabId?: string;
  /** ID DOM element untuk auto-focus / auto-scroll */
  elementId?: string;
}

export type FormValidationSchema<T = any> = {
  [K in keyof T]?: ValidationRule<T>;
} & {
  [key: string]: ValidationRule<T>;
};

export interface FormValidationError {
  field: string;
  label: string;
  message: string;
  tabId?: string;
  elementId?: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  errorList: FormValidationError[];
  firstError?: FormValidationError;
}

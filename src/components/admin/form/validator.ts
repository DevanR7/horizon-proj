import {
  FormValidationSchema,
  FormValidationResult,
  FormValidationError,
} from "./types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^(https?:\/\/|mailto:)[^\s/$.?#].[^\s]*$/i;

export function validateAdminForm<T extends Record<string, any>>(
  values: T,
  schema: FormValidationSchema<T>
): FormValidationResult {
  const errors: Record<string, string> = {};
  const errorList: FormValidationError[] = [];

  for (const [fieldKey, rule] of Object.entries(schema)) {
    if (!rule) continue;

    // Skip if dependsOn condition evaluates to false
    if (rule.dependsOn) {
      if (typeof rule.dependsOn === "function") {
        if (!rule.dependsOn(values)) continue;
      } else if (typeof rule.dependsOn === "string") {
        if (!values[rule.dependsOn]) continue;
      }
    }

    const value = values[fieldKey];
    const label = rule.label || fieldKey;
    let fieldError: string | null = null;

    // 1. Checkbox Required Check
    if (rule.requiredCheckbox) {
      const isChecked = value === true || value === "true" || value === "on";
      if (!isChecked) {
        fieldError =
          typeof rule.requiredCheckbox === "string"
            ? rule.requiredCheckbox
            : `${label} wajib disetujui / dicentang.`;
      }
    }

    // 2. Value Required Check (Strings, numbers, arrays, objects)
    if (!fieldError && rule.required) {
      const isEmpty =
        value === undefined ||
        value === null ||
        (typeof value === "string" && value.trim() === "") ||
        (Array.isArray(value) && value.length === 0);

      if (isEmpty) {
        fieldError =
          typeof rule.required === "string"
            ? rule.required
            : `${label} wajib diisi.`;
      }
    }

    // If empty and not required, we can skip remaining validations for this field
    const hasValue =
      value !== undefined &&
      value !== null &&
      (typeof value !== "string" || value.trim() !== "");

    if (!fieldError && hasValue) {
      const strVal = typeof value === "string" ? value.trim() : String(value);

      // 3. Type validations
      if (rule.type === "email" && !EMAIL_REGEX.test(strVal)) {
        fieldError = `Format email ${label} tidak valid.`;
      } else if (rule.type === "url") {
        const looksLikeUrl =
          URL_REGEX.test(strVal) ||
          strVal.startsWith("http://") ||
          strVal.startsWith("https://");
        if (!looksLikeUrl) {
          fieldError = `Tautan ${label} harus diawali dengan http:// atau https://.`;
        }
      } else if (rule.type === "number") {
        const numVal = Number(value);
        if (isNaN(numVal)) {
          fieldError = `${label} harus berupa angka yang valid.`;
        }
      }

      // 4. Min/Max Length (for strings/arrays)
      if (!fieldError && rule.minLength !== undefined) {
        const [minLen, msg] = Array.isArray(rule.minLength)
          ? rule.minLength
          : [rule.minLength, `${label} minimal terdiri dari ${rule.minLength} karakter.`];
        if (strVal.length < minLen) {
          fieldError = msg;
        }
      }

      if (!fieldError && rule.maxLength !== undefined) {
        const [maxLen, msg] = Array.isArray(rule.maxLength)
          ? rule.maxLength
          : [rule.maxLength, `${label} maksimal ${rule.maxLength} karakter.`];
        if (strVal.length > maxLen) {
          fieldError = msg;
        }
      }

      // 5. Min/Max Numeric Value
      if (!fieldError && rule.min !== undefined) {
        const numVal = Number(value);
        const [minVal, msg] = Array.isArray(rule.min)
          ? rule.min
          : [rule.min, `${label} minimal bernilai ${rule.min}.`];
        if (!isNaN(numVal) && numVal < minVal) {
          fieldError = msg;
        }
      }

      if (!fieldError && rule.max !== undefined) {
        const numVal = Number(value);
        const [maxVal, msg] = Array.isArray(rule.max)
          ? rule.max
          : [rule.max, `${label} maksimal bernilai ${rule.max}.`];
        if (!isNaN(numVal) && numVal > maxVal) {
          fieldError = msg;
        }
      }

      // 6. Regex Pattern
      if (!fieldError && rule.pattern !== undefined) {
        const [regex, msg] = Array.isArray(rule.pattern)
          ? rule.pattern
          : [rule.pattern, `Format ${label} tidak sesuai ketentuan.`];
        if (!regex.test(strVal)) {
          fieldError = msg;
        }
      }
    }

    // 7. Custom Validation Function
    if (!fieldError && rule.custom) {
      const customRes = rule.custom(value, values);
      if (typeof customRes === "string" && customRes.trim() !== "") {
        fieldError = customRes;
      } else if (customRes === false) {
        fieldError = `${label} tidak valid.`;
      }
    }

    // If an error was found, record it
    if (fieldError) {
      errors[fieldKey] = fieldError;
      errorList.push({
        field: fieldKey,
        label,
        message: fieldError,
        tabId: rule.tabId,
        elementId: rule.elementId || fieldKey,
      });
    }
  }

  return {
    isValid: errorList.length === 0,
    errors,
    errorList,
    firstError: errorList[0],
  };
}

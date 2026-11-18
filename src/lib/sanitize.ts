/**
 * Lightweight XSS Sanitizer for Rich Text & User/Admin Submitted Content.
 * Strips script tags, iframes, object/embed tags, javascript: pseudo-protocols,
 * and dangerous inline event handlers (e.g. onerror, onload, onclick).
 */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return "";

  return html
    // 1. Remove dangerous executable tags and contents
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, "")
    .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    // 2. Remove dangerous inline attributes (onerror, onload, onclick, onmouseover, etc.)
    .replace(/\s+on[a-zA-Z]+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, "")
    // 3. Remove javascript: and data: text in href/src attributes
    .replace(/href\s*=\s*['"]\s*javascript:[^'"]*['"]/gi, 'href="#"')
    .replace(/src\s*=\s*['"]\s*javascript:[^'"]*['"]/gi, 'src=""')
    .replace(/href\s*=\s*['"]\s*data:[^'"]*['"]/gi, 'href="#"')
    // 4. Remove standalone unclosed dangerous tags
    .replace(/<\/?(script|iframe|object|embed|applet|meta|link|base)[^>]*>/gi, "");
}

export interface SvgSanitizeResult {
  isValid: boolean;
  sanitized: string;
  error?: string;
}

/**
 * Sanitizer berkas SVG untuk mencegah Stored Cross-Site Scripting (XSS)
 * dan XML External Entity (XXE) Injection.
 */
export function validateAndSanitizeSvg(svgContent: string): SvgSanitizeResult {
  if (!svgContent || typeof svgContent !== "string") {
    return { isValid: false, sanitized: "", error: "Konten SVG kosong atau tidak valid." };
  }

  const trimmed = svgContent.trim();

  // 1. Validasi struktur dasar SVG
  if (!/<svg\b[^>]*>/i.test(trimmed) || !/<\/svg>/i.test(trimmed)) {
    return { isValid: false, sanitized: "", error: "Format berkas bukan dokumen SVG yang valid." };
  }

  // 2. Blokir injeksi XML Entity / XXE / DOCTYPE SYSTEM/PUBLIC
  if (/<!ENTITY/i.test(trimmed) || /SYSTEM\s+["']/i.test(trimmed) || /PUBLIC\s+["']/i.test(trimmed)) {
    return {
      isValid: false,
      sanitized: "",
      error: "Peringatan Keamanan: Berkas SVG mengandung deklarasi XML Entity (XXE) terlarang.",
    };
  }

  // 3. Tolak tag skrip eksplisit
  if (/<script\b/i.test(trimmed) || /<\/script>/i.test(trimmed)) {
    return {
      isValid: false,
      sanitized: "",
      error: "Peringatan Keamanan: Berkas SVG mengandung skrip yang berisiko keamanan (XSS).",
    };
  }

  // 4. Sanitasi tag dan atribut berbahaya
  const cleanSvg = trimmed
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<foreignObject\b[^<]*(?:(?!<\/foreignObject>)<[^<]*)*<\/foreignObject>/gi, "")
    .replace(/<\/?(foreignObject|iframe|object|embed|applet|meta|link|base)[^>]*>/gi, "")
    .replace(/\s+on[a-zA-Z]+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, "")
    .replace(/(?:href|xlink:href)\s*=\s*['"]\s*(?:javascript:|data:text\/html)[^'"]*['"]/gi, 'href="#"')
    .replace(/(?:href|xlink:href)\s*=\s*(?:javascript:|data:text\/html)[^\s>]*/gi, 'href="#"');

  // 5. Verifikasi ulang tidak ada sisa atribut event handler
  if (/\bon[a-zA-Z]+\s*=/i.test(cleanSvg) || /javascript:/i.test(cleanSvg)) {
    return {
      isValid: false,
      sanitized: "",
      error: "Peringatan Keamanan: Berkas SVG mengandung atribut event handler terlarang.",
    };
  }

  return { isValid: true, sanitized: cleanSvg };
}


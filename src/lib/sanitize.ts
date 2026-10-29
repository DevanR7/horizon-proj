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


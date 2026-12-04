/**
 * Allowlist-based HTML, URL, and SVG Sanitizer for Rich Text & Uploaded Assets.
 * Replaces fragile blocklist regexes with deterministic tag/attribute tokenization
 * to prevent Stored XSS, HTML/XML entity obfuscation, and dangerous URI schemes.
 */

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  colon: ":",
  tab: "\t",
  newline: "\n",
};

/**
 * Decodes numeric (decimal/hex, with or without trailing semicolon) and named HTML/XML entities
 * for accurate security inspection of URLs and attributes.
 */
export function decodeHtmlEntities(input: string): string {
  if (!input) return "";
  return input
    .replace(/&#x([0-9a-fA-F]{1,7});?/g, (_m, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&#([0-9]{1,7});?/g, (_m, dec: string) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&([a-zA-Z]+);?/g, (full, name: string) => {
      const lower = name.toLowerCase();
      return lower in NAMED_ENTITIES ? NAMED_ENTITIES[lower] : full;
    });
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export interface SanitizeUrlOptions {
  allowRelative?: boolean;
  allowMailto?: boolean;
  allowHash?: boolean;
}

/**
 * Validates and normalizes URLs against an explicit protocol allowlist.
 * Returns null if the URL uses a dangerous scheme (javascript:, data:, vbscript:, file:, etc.)
 * or protocol-relative / backslash bypasses.
 */
export function sanitizeUrl(
  rawUrl: string | null | undefined,
  options: SanitizeUrlOptions = {}
): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const {
    allowRelative = true,
    allowMailto = false,
    allowHash = false,
  } = options;

  // Inspect decoded & control-stripped representation to catch entity-encoded schemes
  const decodedCompact = decodeHtmlEntities(trimmed).replace(/[\u0000-\u0020]+/g, "");
  if (!decodedCompact) return null;

  if (allowHash && trimmed.startsWith("#")) {
    if (/[\u0000-\u001f<>"]/.test(trimmed)) return null;
    return trimmed;
  }

  if (allowRelative && trimmed.startsWith("/")) {
    if (
      trimmed.startsWith("//") ||
      trimmed.startsWith("/\\") ||
      decodedCompact.startsWith("//") ||
      decodedCompact.startsWith("/\\") ||
      /[\u0000-\u001f]/.test(trimmed)
    ) {
      return null;
    }
    return trimmed;
  }

  // Block explicit scheme before URL parse if entity-obfuscated
  const schemeMatch = decodedCompact.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (!schemeMatch) {
    return null;
  }

  const scheme = `${schemeMatch[1].toLowerCase()}:`;
  const allowedSchemes = new Set(["https:", "http:"]);
  if (allowMailto) {
    allowedSchemes.add("mailto:");
    allowedSchemes.add("tel:");
  }

  if (!allowedSchemes.has(scheme)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (!allowedSchemes.has(parsed.protocol.toLowerCase())) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

const ALLOWED_HTML_TAGS = new Set([
  "p",
  "div",
  "span",
  "br",
  "hr",
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "strike",
  "del",
  "ul",
  "ol",
  "li",
  "blockquote",
  "code",
  "pre",
  "sub",
  "sup",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
]);

const VOID_HTML_TAGS = new Set(["br", "hr"]);

interface ParsedTagAttribute {
  name: string;
  value: string;
}

function parseAttributes(
  attrSource: string,
  preserveCase = false
): ParsedTagAttribute[] {
  const attrs: ParsedTagAttribute[] = [];
  let i = 0;
  const len = attrSource.length;

  while (i < len) {
    // Skip whitespace and stray slashes
    while (i < len && /[\s/]/.test(attrSource[i])) i++;
    if (i >= len) break;

    const nameStart = i;
    while (i < len && !/[\s=/>"']/.test(attrSource[i])) i++;
    const originalName = attrSource.slice(nameStart, i);
    const rawName = preserveCase ? originalName : originalName.toLowerCase();

    if (!rawName) {
      i++;
      continue;
    }

    while (i < len && /\s/.test(attrSource[i])) i++;

    let value = "";
    if (i < len && attrSource[i] === "=") {
      i++; // consume '='
      while (i < len && /\s/.test(attrSource[i])) i++;

      if (i < len && (attrSource[i] === '"' || attrSource[i] === "'")) {
        const quote = attrSource[i];
        i++;
        const valStart = i;
        while (i < len && attrSource[i] !== quote) i++;
        value = attrSource.slice(valStart, i);
        if (i < len && attrSource[i] === quote) i++;
      } else {
        const valStart = i;
        while (i < len && !/[\s>]/.test(attrSource[i])) i++;
        value = attrSource.slice(valStart, i);
      }
    }

    attrs.push({ name: rawName, value });
  }

  return attrs;
}

function sanitizeAllowedHtmlTag(rawInsideTag: string): string {
  let cursor = 0;
  const len = rawInsideTag.length;

  while (cursor < len && /\s/.test(rawInsideTag[cursor])) cursor++;
  let isClosing = false;
  if (rawInsideTag[cursor] === "/") {
    isClosing = true;
    cursor++;
    while (cursor < len && /\s/.test(rawInsideTag[cursor])) cursor++;
  }

  const nameStart = cursor;
  while (cursor < len && /[a-zA-Z0-9]/.test(rawInsideTag[cursor])) cursor++;
  const tagName = rawInsideTag.slice(nameStart, cursor).toLowerCase();

  if (!tagName || !ALLOWED_HTML_TAGS.has(tagName)) {
    return "";
  }

  if (isClosing) {
    return VOID_HTML_TAGS.has(tagName) ? "" : `</${tagName}>`;
  }

  const parsedAttrs = parseAttributes(rawInsideTag.slice(cursor));
  const safeAttrs: string[] = [];
  let hasHref = false;

  for (const attr of parsedAttrs) {
    if (attr.name === "align") {
      const alignVal = attr.value.trim().toLowerCase();
      if (
        alignVal === "left" ||
        alignVal === "center" ||
        alignVal === "right" ||
        alignVal === "justify"
      ) {
        safeAttrs.push(`align="${alignVal}"`);
      }
    } else if (attr.name === "style") {
      const decodedStyle = decodeHtmlEntities(attr.value);
      const alignMatch = decodedStyle.match(
        /(?:^|;)\s*text-align\s*:\s*(left|center|right|justify)\s*(?:;|$)/i
      );
      if (alignMatch?.[1]) {
        safeAttrs.push(`style="text-align: ${alignMatch[1].toLowerCase()};"`);
      }
    } else if (attr.name === "class") {
      const safeClasses = attr.value
        .split(/\s+/)
        .filter((token) => /^[a-zA-Z0-9_-]{1,48}$/.test(token));
      if (safeClasses.length > 0) {
        safeAttrs.push(`class="${safeClasses.join(" ")}"`);
      }
    } else if (attr.name === "href" && tagName === "a") {
      const cleanHref = sanitizeUrl(attr.value, {
        allowRelative: true,
        allowMailto: true,
        allowHash: true,
      });
      safeAttrs.push(`href="${escapeHtmlAttr(cleanHref || "#")}"`);
      hasHref = true;
    }
  }

  if (tagName === "a" && hasHref) {
    safeAttrs.push('rel="noopener noreferrer"');
  }

  const attrSuffix = safeAttrs.length > 0 ? ` ${safeAttrs.join(" ")}` : "";
  return VOID_HTML_TAGS.has(tagName) ? `<${tagName}${attrSuffix} />` : `<${tagName}${attrSuffix}>`;
}

/**
 * Tokenizes HTML character-by-character and reconstructs only allowlisted formatting tags
 * and strictly validated attributes.
 */
export function sanitizeHtml(html: string | null | undefined): string {
  if (!html || typeof html !== "string") return "";

  // 1. Strip non-display / executable container blocks along with their inner text
  const strippedContainers = html
    .replace(/<!--[\s\S]*?(?:-->|$)/g, "")
    .replace(
      /<(script|style|iframe|object|embed|svg|math|noscript|template)\b[\s\S]*?(?:<\/\1\s*>|$)/gi,
      ""
    );

  // 2. Walk character-by-character to tokenize tags safely (respecting quotes)
  let output = "";
  let i = 0;
  const len = strippedContainers.length;

  while (i < len) {
    const ch = strippedContainers[i];
    if (ch !== "<") {
      output += ch;
      i++;
      continue;
    }

    // Find matching '>' while respecting quoted strings inside tag attributes
    let j = i + 1;
    let quote: string | null = null;
    while (j < len) {
      const c = strippedContainers[j];
      if (quote) {
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'") {
        quote = c;
      } else if (c === ">") {
        break;
      }
      j++;
    }

    if (j >= len) {
      // Unclosed '<': escape literally so browser cannot fuse it into a tag
      output += "&lt;";
      i++;
      continue;
    }

    const insideTag = strippedContainers.slice(i + 1, j);
    output += sanitizeAllowedHtmlTag(insideTag);
    i = j + 1;
  }

  return output;
}

export type RichTextAlign = "left" | "center" | "right" | "justify";

/**
 * Inspects HTML string emitted by RichTextEditor (`style="text-align: ..."` or `align="..."`)
 * to detect an explicit root alignment configured in the admin editor.
 */
export function detectHtmlTextAlign(html?: string | null): RichTextAlign | null {
  if (!html) return null;
  const styleMatch = html.match(/text-align\s*:\s*(left|center|right|justify)/i);
  if (styleMatch?.[1]) {
    return styleMatch[1].toLowerCase() as RichTextAlign;
  }
  const attrMatch = html.match(/\balign\s*=\s*["']?\s*(left|center|right|justify)\s*["']?/i);
  if (attrMatch?.[1]) {
    return attrMatch[1].toLowerCase() as RichTextAlign;
  }
  return null;
}

function hasBalancedDivTags(fragment: string): boolean {
  const tokens = fragment.match(/<\/?div\b/gi);
  if (!tokens) return true;
  let depth = 0;
  for (const token of tokens) {
    if (token.toLowerCase() === "</div") {
      depth -= 1;
      if (depth < 0) return false;
    } else {
      depth += 1;
    }
  }
  return depth === 0;
}

/**
 * Applies or updates root alignment inside rich-text HTML without dropping content,
 * or persists alignment as `<div style="text-align: ..."></div>` when empty.
 */
export function setHtmlTextAlign(
  html: string | null | undefined,
  align: RichTextAlign
): string {
  const safeAlign: RichTextAlign =
    align === "center" || align === "right" || align === "justify" ? align : "left";
  const trimmed = sanitizeHtml(html).trim();
  const plain = trimmed
    .replace(/<(?!hr\b)[^>]*>/gi, "")
    .replace(/&nbsp;/gi, " ")
    .trim();

  if (!plain) {
    return `<div style="text-align: ${safeAlign};"></div>`;
  }

  let inner = trimmed;
  const outerDivMatch = inner.match(
    /^<div\s+style=["']\s*text-align\s*:\s*(?:left|center|right|justify)\s*;?\s*["']\s*>([\s\S]*)<\/div>$/i
  );
  if (outerDivMatch?.[1] !== undefined && hasBalancedDivTags(outerDivMatch[1])) {
    inner = outerDivMatch[1].trim();
  }

  const normalizedInner = inner
    .replace(
      /(text-align\s*:\s*)(left|center|right|justify)/gi,
      `$1${safeAlign}`
    )
    .replace(/\s+align\s*=\s*["']?\s*(?:left|center|right|justify)\s*["']?/gi, "");

  return `<div style="text-align: ${safeAlign};">${normalizedInner}</div>`;
}

/**
 * Maps a RichTextAlign setting to flex/text utility classes for metric cards and previews.
 */
export function getAlignFlexClasses(align: RichTextAlign): {
  container: string;
  valueRow: string;
} {
  switch (align) {
    case "center":
      return {
        container: "items-center text-center",
        valueRow: "justify-center",
      };
    case "right":
      return {
        container: "items-end text-right",
        valueRow: "justify-end",
      };
    case "justify":
      return {
        container: "items-stretch text-justify",
        valueRow: "justify-start",
      };
    case "left":
    default:
      return {
        container: "items-start text-left",
        valueRow: "justify-start",
      };
  }
}

/**
 * Converts optional inline markdown emphasis tokens (*strong*, _accent_) safely
 * inside text segments outside HTML tags, used for backward compatibility with Ethos quotes.
 */
export function applyInlineAccentTokens(html: string): string {
  if (!html) return "";
  return html
    .split(/(<[^>]+>)/g)
    .map((segment) => {
      if (!segment || segment.startsWith("<")) return segment;
      return segment
        .replace(/\*([^*<>]+)\*/g, '<strong class="rich-strong">$1</strong>')
        .replace(/_([^_<>]+)_/g, '<span class="rich-accent">$1</span>');
    })
    .join("");
}

export interface SvgSanitizeResult {
  isValid: boolean;
  sanitized: string;
  error?: string;
}

// Case-sensitive SVG XML attributes whose casing must remain exact for browsers to honor them
const SVG_CAMELCASE_ATTRS = new Map<string, string>([
  ["viewbox", "viewBox"],
  ["preserveaspectratio", "preserveAspectRatio"],
  ["gradientunits", "gradientUnits"],
  ["gradienttransform", "gradientTransform"],
  ["patternunits", "patternUnits"],
  ["patterncontentunits", "patternContentUnits"],
  ["patterntransform", "patternTransform"],
  ["clippathunits", "clipPathUnits"],
  ["maskunits", "maskUnits"],
  ["maskcontentunits", "maskContentUnits"],
  ["filterunits", "filterUnits"],
  ["primitiveunits", "primitiveUnits"],
  ["spreadmethod", "spreadMethod"],
  ["stddeviation", "stdDeviation"],
  ["basefrequency", "baseFrequency"],
  ["numoctaves", "numOctaves"],
  ["stitchtiles", "stitchTiles"],
  ["tablevalues", "tableValues"],
  ["markerwidth", "markerWidth"],
  ["markerheight", "markerHeight"],
  ["refx", "refX"],
  ["refy", "refY"],
  ["markerunits", "markerUnits"],
  ["textlength", "textLength"],
  ["lengthadjust", "lengthAdjust"],
  ["startoffset", "startOffset"],
  ["pathlength", "pathLength"],
  ["specularconstant", "specularConstant"],
  ["specularexponent", "specularExponent"],
  ["surfacescale", "surfaceScale"],
  ["diffuseconstant", "diffuseConstant"],
  ["kernelmatrix", "kernelMatrix"],
  ["kernelunitlength", "kernelUnitLength"],
  ["targetx", "targetX"],
  ["targety", "targetY"],
  ["edgemode", "edgeMode"],
  ["pointsatx", "pointsAtX"],
  ["pointsaty", "pointsAtY"],
  ["pointsatz", "pointsAtZ"],
  ["limitingconeangle", "limitingConeAngle"],
  ["xlink:href", "xlink:href"],
  ["xml:space", "xml:space"],
]);

const ALLOWED_SVG_TAGS = new Set([
  "svg",
  "g",
  "path",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "text",
  "tspan",
  "defs",
  "lineargradient",
  "radialgradient",
  "stop",
  "clippath",
  "mask",
  "pattern",
  "symbol",
  "use",
  "title",
  "desc",
  "style",
  "filter",
  "fegaussianblur",
  "feoffset",
  "feblend",
  "fecolormatrix",
  "fecomponenttransfer",
  "fefunca",
  "fefuncr",
  "fefuncg",
  "fefuncb",
  "femerge",
  "femergenode",
  "fecomposite",
  "feflood",
  "fedropshadow",
]);

function sanitizeSvgCss(css: string): string {
  const decoded = decodeHtmlEntities(css);
  if (
    /@import/i.test(decoded) ||
    /expression\s*\(/i.test(decoded) ||
    /javascript\s*:/i.test(decoded) ||
    /vbscript\s*:/i.test(decoded) ||
    /-moz-binding/i.test(decoded) ||
    /behavior\s*:/i.test(decoded)
  ) {
    return "";
  }

  // Only allow local fragment url(#id) inside SVG CSS; strip external/data url(...)
  return css.replace(/url\s*\(\s*(['"]?)(.*?)\1\s*\)/gi, (_m, _q: string, target: string) => {
    const cleanTarget = decodeHtmlEntities(target).trim();
    if (/^#[a-zA-Z0-9_.-]+$/.test(cleanTarget)) {
      return `url(${cleanTarget})`;
    }
    return "none";
  });
}

/**
 * Sanitizer berkas SVG berbasis allowlist elemen & atribut untuk mencegah Stored XSS,
 * entitas XML terenkode, animasi mutasi atribut (<set>/<animate>), dan XXE Injection.
 */
export function validateAndSanitizeSvg(svgContent: string): SvgSanitizeResult {
  if (!svgContent || typeof svgContent !== "string") {
    return { isValid: false, sanitized: "", error: "Konten SVG kosong atau tidak valid." };
  }

  const trimmed = svgContent.replace(/^\uFEFF/, "").trim();

  // 1. Validasi struktur dasar SVG
  if (!/<svg\b[^>]*>/i.test(trimmed) || !/<\/svg\s*>/i.test(trimmed)) {
    return { isValid: false, sanitized: "", error: "Format berkas bukan dokumen SVG yang valid." };
  }

  // 2. Blokir injeksi XML Entity / XXE / Internal DTD Subset (<!ENTITY atau <!DOCTYPE ... [ ... ]>)
  if (
    /<!ENTITY/i.test(trimmed) ||
    /<!DOCTYPE[^>]*\[/i.test(trimmed) ||
    /SYSTEM\s+["']\s*(?:file|php|expect|jar|netdoc|gopher|data):/i.test(trimmed)
  ) {
    return {
      isValid: false,
      sanitized: "",
      error: "Peringatan Keamanan: Berkas SVG mengandung deklarasi XML Entity (XXE) terlarang.",
    };
  }

  // 3. Inspeksi terhadap representasi terdekode untuk menangkap bypass entitas karakter XML
  const decodedInspect = decodeHtmlEntities(trimmed).replace(/[\u0000-\u0020]+/g, " ");
  if (
    /<\s*\/?\s*(script|foreignobject|iframe|object|embed|applet|meta(?!data\b)|link|base|animate|set|animatemotion|animatetransform|audio|video)\b/i.test(
      decodedInspect
    ) ||
    /(?:[\s/"'<])on[a-zA-Z]+\s*=/i.test(decodedInspect) ||
    /(?:javascript|vbscript|data\s*:\s*(?:text\/html|image\/svg\+xml))\s*:/i.test(
      decodedInspect.replace(/\s+/g, "")
    )
  ) {
    return {
      isValid: false,
      sanitized: "",
      error: "Peringatan Keamanan: Berkas SVG mengandung elemen aktif, event handler, atau skrip berbahaya.",
    };
  }

  // 4. Bersihkan deklarasi XML, DOCTYPE standar W3C, komentar, metadata editor, serta sanitasi isi blok <style> (termasuk CDATA)
  const preCleaned = trimmed
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[^>\[]*>/gi, "")
    .replace(/<!--[\s\S]*?(?:-->|$)/g, "")
    .replace(/<metadata\b[^>]*\/>/gi, "")
    .replace(/<metadata\b[\s\S]*?<\/metadata\s*>/gi, "")
    .replace(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi, (_m, _attrs: string, cssBody: string) => {
      const unwrappedCss = cssBody.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
      const safeCss = sanitizeSvgCss(unwrappedCss);
      return safeCss ? `<style>${safeCss}</style>` : "";
    })
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_m, textBody: string) => escapeHtmlAttr(textBody));

  // 5. Tokenisasi setiap tag SVG dan hanya pertahankan tag & atribut yang aman
  let sanitized = "";
  let i = 0;
  const len = preCleaned.length;

  while (i < len) {
    if (preCleaned[i] !== "<") {
      sanitized += preCleaned[i];
      i++;
      continue;
    }

    let j = i + 1;
    let quote: string | null = null;
    while (j < len) {
      const c = preCleaned[j];
      if (quote) {
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'") {
        quote = c;
      } else if (c === ">") {
        break;
      }
      j++;
    }

    if (j >= len) {
      return {
        isValid: false,
        sanitized: "",
        error: "Struktur tag XML pada berkas SVG rusak atau tidak tertutup.",
      };
    }

    const rawInside = preCleaned.slice(i + 1, j).trim();
    const selfClosing = rawInside.endsWith("/");
    const coreInside = selfClosing ? rawInside.slice(0, -1).trim() : rawInside;

    let cursor = 0;
    let isClosing = false;
    if (coreInside.startsWith("/")) {
      isClosing = true;
      cursor = 1;
      while (cursor < coreInside.length && /\s/.test(coreInside[cursor])) cursor++;
    }

    const nameStart = cursor;
    while (cursor < coreInside.length && /[a-zA-Z0-9:_-]/.test(coreInside[cursor])) cursor++;
    const rawTagName = coreInside.slice(nameStart, cursor);
    const lowerTagName = rawTagName.toLowerCase();

    if (!ALLOWED_SVG_TAGS.has(lowerTagName)) {
      // Lewati tag SVG yang tidak masuk daftar aman (seperti <a>, <image>, elemen asing)
      i = j + 1;
      continue;
    }

    if (isClosing) {
      sanitized += `</${rawTagName}>`;
      i = j + 1;
      continue;
    }

    const attrs = parseAttributes(coreInside.slice(cursor), true);
    const safeAttrs: string[] = [];

    for (const attr of attrs) {
      const attrName = attr.name.toLowerCase();
      const canonicalAttrName = SVG_CAMELCASE_ATTRS.get(attrName) || attr.name;
      if (attrName.startsWith("on")) {
        return {
          isValid: false,
          sanitized: "",
          error: "Peringatan Keamanan: Berkas SVG mengandung atribut event handler terlarang.",
        };
      }

      if (!/^[a-zA-Z_:][a-zA-Z0-9_.:-]*$/.test(canonicalAttrName)) {
        continue;
      }

      const decodedVal = decodeHtmlEntities(attr.value).trim();

      if (attrName === "href" || attrName === "xlink:href") {
        // Hanya izinkan referensi ID internal (#gradientId) di dalam SVG
        if (/^#[a-zA-Z0-9_.-]+$/.test(decodedVal)) {
          safeAttrs.push(`${canonicalAttrName}="${escapeHtmlAttr(decodedVal)}"`);
        }
        continue;
      }

      if (attrName === "style") {
        const safeStyle = sanitizeSvgCss(attr.value);
        if (safeStyle) {
          safeAttrs.push(`${canonicalAttrName}="${escapeHtmlAttr(safeStyle)}"`);
        }
        continue;
      }

      const compactDecoded = decodedVal.replace(/[\u0000-\u0020]+/g, "");
      if (/^(?:javascript|vbscript|data):/i.test(compactDecoded)) {
        return {
          isValid: false,
          sanitized: "",
          error: "Peringatan Keamanan: Berkas SVG mengandung skema URI berbahaya.",
        };
      }

      if (/url\s*\(/i.test(decodedVal)) {
        const cleanedUrlAttr = sanitizeSvgCss(attr.value);
        safeAttrs.push(`${canonicalAttrName}="${escapeHtmlAttr(cleanedUrlAttr)}"`);
        continue;
      }

      safeAttrs.push(`${canonicalAttrName}="${escapeHtmlAttr(attr.value)}"`);
    }

    const attrStr = safeAttrs.length > 0 ? ` ${safeAttrs.join(" ")}` : "";
    sanitized += selfClosing ? `<${rawTagName}${attrStr} />` : `<${rawTagName}${attrStr}>`;
    i = j + 1;
  }

  return { isValid: true, sanitized };
}

/**
 * Menetralkan karakter pemicu rumus spreadsheet (=, +, -, @, tab, CR) pada ekspor CSV/XLS
 * sekaligus mensterilkan karakter HTML untuk mencegah Formula Injection di perangkat admin.
 */
export function sanitizeSpreadsheetCell(value: string | null | undefined): string {
  if (!value) return "";
  const raw = String(value);
  const needsFormulaPrefix = /^[\s\u0000-\u001f]*[=+\-@]/.test(raw) || /^[\t\r]/.test(raw);
  const safeRaw = needsFormulaPrefix ? `'${raw.trimStart()}` : raw;

  return safeRaw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, (ch, offset) => (needsFormulaPrefix && offset === 0 ? "'" : "&#39;"))
    .replace(/\r?\n/g, "<br/>");
}

/**
 * Serialisasi JSON-LD yang aman dari serangan penutupan dini tag </script> (Script Breakout XSS).
 */
export function serializeSafeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Memvalidasi kesesuaian magic-bytes binary berkas unggahan terhadap tipe MIME yang dideklarasikan.
 */
export function verifyUploadedFileMagicBytes(
  buffer: Buffer,
  mimeType: string
): boolean {
  if (!buffer || buffer.length < 4) return false;

  switch (mimeType) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;

    case "image/png":
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );

    case "image/gif": {
      if (buffer.length < 6) return false;
      const sig = buffer.subarray(0, 6).toString("ascii");
      return sig === "GIF87a" || sig === "GIF89a";
    }

    case "image/webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );

    case "image/avif": {
      if (buffer.length < 12) return false;
      const box = buffer.subarray(4, 8).toString("ascii");
      const brand = buffer.subarray(8, 12).toString("ascii");
      return (
        box === "ftyp" &&
        (brand === "avif" || brand === "avis" || brand === "mif1" || brand === "msf1")
      );
    }

    case "application/pdf":
      return (
        buffer.length >= 5 &&
        buffer.subarray(0, 5).toString("ascii") === "%PDF-"
      );

    case "video/mp4":
    case "video/quicktime": {
      if (buffer.length < 8) return false;
      const atom = buffer.subarray(4, 8).toString("ascii");
      return (
        atom === "ftyp" ||
        atom === "moov" ||
        atom === "mdat" ||
        atom === "wide" ||
        atom === "free"
      );
    }

    case "video/webm":
      return (
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3
      );

    case "video/ogg":
      return buffer.subarray(0, 4).toString("ascii") === "OggS";

    case "image/svg+xml": {
      const head = buffer.subarray(0, 8192).toString("utf8").replace(/^\uFEFF/, "").trimStart();
      return head.startsWith("<svg") || head.startsWith("<?xml") || head.includes("<svg");
    }

    default:
      return false;
  }
}

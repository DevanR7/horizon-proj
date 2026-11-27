"use client";

import React, { useMemo } from "react";
import { cn, isRichText, stripHtml } from "@/lib/utils";
import {
  sanitizeHtml,
  detectHtmlTextAlign,
  applyInlineAccentTokens,
  type RichTextAlign,
} from "@/lib/sanitize";
import { hyphenateText } from "@/lib/syllabify";

export interface RichTextContentProps {
  /** Plain text or sanitized HTML saved by RichTextEditor */
  content?: string | null;
  /** Optional fallback text if content is empty */
  fallback?: string;
  /** Fallback text alignment used ONLY when RichTextEditor did not specify explicit align */
  defaultAlign?: RichTextAlign | "inherit";
  /** Parse inline *bold* and _accent_ markers (used for ethos quotes) */
  parseMarkdownAccents?: boolean;
  /** Document language hint for soft hyphenation when text is justified */
  lang?: "id" | "en";
  /** Optional syllabification helper for plain justified paragraphs */
  hyphenatePlain?: boolean;
  /** Additional classes */
  className?: string;
  /** Container tag */
  as?: "div" | "blockquote";
}

const ALIGN_CLASS_MAP: Record<RichTextAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "rich-text-justify",
};

/**
 * Renders plain or RichTextEditor HTML content while preserving explicit
 * admin-configured text alignment (center, justify, left, right).
 */
export function RichTextContent({
  content,
  fallback = "",
  defaultAlign = "inherit",
  parseMarkdownAccents = false,
  lang = "en",
  hyphenatePlain = false,
  className,
  as = "div",
}: RichTextContentProps) {
  const sourceText = useMemo(() => {
    const cleaned = content?.trim();
    if (cleaned && stripHtml(cleaned).length > 0) {
      return cleaned;
    }
    return fallback;
  }, [content, fallback]);

  const containsHtml = isRichText(sourceText);
  const explicitAlign = detectHtmlTextAlign(sourceText);
  const effectiveAlign = explicitAlign || (defaultAlign === "inherit" ? null : defaultAlign);

  const processedHtml = useMemo(() => {
    if (!sourceText) return "";
    if (!containsHtml && !parseMarkdownAccents) return "";
    let html = containsHtml ? sanitizeHtml(sourceText) : sourceText;
    if (parseMarkdownAccents) {
      html = applyInlineAccentTokens(html);
    }
    return sanitizeHtml(html);
  }, [sourceText, containsHtml, parseMarkdownAccents]);

  if (!sourceText) return null;

  const Tag = as;
  const alignClass = effectiveAlign ? ALIGN_CLASS_MAP[effectiveAlign] : "";

  if (containsHtml || parseMarkdownAccents) {
    return (
      <Tag
        lang={lang}
        data-rich-align={explicitAlign || "default"}
        className={cn("rich-text-content", alignClass, className)}
        dangerouslySetInnerHTML={{ __html: processedHtml }}
      />
    );
  }

  const displayPlain =
    hyphenatePlain && effectiveAlign === "justify"
      ? hyphenateText(sourceText)
      : sourceText;

  return (
    <Tag
      lang={lang}
      data-rich-align="default"
      className={cn(
        "rich-text-content whitespace-pre-line",
        alignClass,
        className
      )}
      style={
        effectiveAlign === "justify" && hyphenatePlain
          ? { hyphens: "manual", wordBreak: "normal", overflowWrap: "break-word" }
          : undefined
      }
    >
      {displayPlain}
    </Tag>
  );
}

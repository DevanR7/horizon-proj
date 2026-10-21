/**
 * Smart Translation & Indonesian EYD Localization Engine
 * Provides dual-engine translation:
 * 1. Google Gemini AI (if GEMINI_API_KEY or GOOGLE_API_KEY is configured or passed)
 * 2. High-speed Neural Translation Fallback + Indonesian EYD & Tech Lexicon Post-Processor (100% free, zero-config)
 */

export interface TranslateOptions {
  text: string;
  sourceLang: "en" | "id";
  targetLang: "en" | "id";
  fieldType?:
    | "title"
    | "phase"
    | "description"
    | "deliverable"
    | "tags"
    | "practices"
    | "category"
    | "milestone"
    | "heading"
    | "subheading"
    | "badge"
    | string;
  apiKey?: string;
}

export interface TranslateResult {
  translatedText: string;
  sourceEngine: "gemini" | "neural_eyd";
  detectedLang?: string;
}

// Indonesian EYD and technical lexicon dictionary
const ID_EYD_REPLACEMENTS: Array<[RegExp, string]> = [
  // Common informal/obsolete words -> EYD standard
  [/\banalisa\b/gi, "analisis"],
  [/\bsistim\b/gi, "sistem"],
  [/\bkwalitas\b/gi, "kualitas"],
  [/\bpraktek\b/gi, "praktik"],
  [/\bstandarisasi\b/gi, "standardisasi"],
  [/\befektifitas\b/gi, "efektivitas"],
  [/\baktifitas\b/gi, "aktivitas"],
  [/\bresiko\b/gi, "risiko"],
  [/\bmetodology\b/gi, "metodologi"],
  [/\bmerubah\b/gi, "mengubah"],
  [/\bberfikir\b/gi, "berpikir"],
  [/\bprojek\b/gi, "proyek"],
  [/\bkompleksitas\b/gi, "kompleksitas"],
  [/\bmensupport\b/gi, "mendukung"],
  [/\bmenspesifikasikan\b/gi, "menentukan spesifikasi"],
  [/\bmensinkronisasi\b/gi, "menyinkronkan"],
  [/\bmeng-eliminasi\b/gi, "mengeliminasi"],
  [/\bmeng-optimasi\b/gi, "mengoptimasi"],
  [/\bdi deploy\b/gi, "diterapkan"],
  [/\bdi-deploy\b/gi, "diterapkan"],
  [/\bdeploy\b/gi, "penerapan"],
  [/\btesting\b/gi, "pengujian"],
  [/\bunit test\b/gi, "pengujian unit"],
  [/\bdatabase schema\b/gi, "skema basis data"],
  [/\bskema database\b/gi, "skema basis data"],
  [/\bdata base\b/gi, "basis data"],
  [/\bdeliverables\b/gi, "hasil luaran"],
  [/\bdeliverable\b/gi, "hasil luaran"],
  [/\bworkflow\b/gi, "alur kerja"],
  [/\bworkflows\b/gi, "alur kerja"],
  [/\bclean codebase\b/gi, "basis kode bersih"],
  [/\bcodebase\b/gi, "basis kode"],
  [/\btech spec\b/gi, "spesifikasi teknis"],
  [/\btechnical spec\b/gi, "spesifikasi teknis"],
  [/\bter struktur\b/gi, "terstruktur"],
  [/\bter uji\b/gi, "teruji"],
  [/\bter integrasi\b/gi, "terintegrasi"],
  [/\bber skala\b/gi, "berskala"],
  [/\bber korelasi\b/gi, "berkorelasi"],
  [/\bber kesinambungan\b/gi, "berkesinambungan"],
];

// Phase prefix formatting
const PHASE_EN_TO_ID: Array<[RegExp, string]> = [
  [/^(?:PHASE|TAHAP)\s+I\s*:/i, "FASE I:"],
  [/^(?:PHASE|TAHAP)\s+II\s*:/i, "FASE II:"],
  [/^(?:PHASE|TAHAP)\s+III\s*:/i, "FASE III:"],
  [/^(?:PHASE|TAHAP)\s+IV\s*:/i, "FASE IV:"],
  [/^(?:PHASE|TAHAP)\s+V\s*:/i, "FASE V:"],
  [/^(?:PHASE|TAHAP)\s+(\d+)\s*:/i, "FASE $1:"],
];

const PHASE_ID_TO_EN: Array<[RegExp, string]> = [
  [/^(?:FASE|TAHAP)\s+I\s*:/i, "PHASE I:"],
  [/^(?:FASE|TAHAP)\s+II\s*:/i, "PHASE II:"],
  [/^(?:FASE|TAHAP)\s+III\s*:/i, "PHASE III:"],
  [/^(?:FASE|TAHAP)\s+IV\s*:/i, "PHASE IV:"],
  [/^(?:FASE|TAHAP)\s+V\s*:/i, "PHASE V:"],
  [/^(?:FASE|TAHAP)\s+(\d+)\s*:/i, "PHASE $1:"],
];

/**
 * Tokenize HTML tags so neural translation services don't alter or mangle them
 */
export function protectHtmlTags(html: string): {
  text: string;
  restore: (translated: string) => string;
} {
  const tags: string[] = [];
  const tokenized = html.replace(/<[^>]+>/g, (match) => {
    const idx = tags.length;
    tags.push(match);
    return `___HTML_TAG_${idx}___`;
  });

  return {
    text: tokenized,
    restore: (translated: string) => {
      let result = translated;
      tags.forEach((tag, idx) => {
        // Match various possible whitespace variations inserted by translation engines
        const pattern = new RegExp(`___\\s*HTML_TAG_${idx}\\s*___`, "g");
        result = result.replace(pattern, tag);
      });
      // Safety cleanup if any broken tokens remain
      return result.replace(/___\\s*HTML_TAG_\\d+\\s*___/g, "");
    },
  };
}

/**
 * Post-process translated text for Indonesian EYD & proper technical phrasing
 */
export function postProcessIndonesianEyd(text: string, fieldType?: string): string {
  let cleaned = text;

  // Handle phase prefix if field is phase or text looks like phase header
  if (fieldType === "phase" || /^(?:PHASE|TAHAP)\s+[IVX\d]+/i.test(cleaned)) {
    for (const [pattern, replacement] of PHASE_EN_TO_ID) {
      if (pattern.test(cleaned)) {
        cleaned = cleaned.replace(pattern, replacement);
        break;
      }
    }
  }

  // Apply EYD replacements
  for (const [pattern, replacement] of ID_EYD_REPLACEMENTS) {
    cleaned = cleaned.replace(pattern, (match) => {
      // Preserve first character casing
      if (match[0] === match[0].toUpperCase() && match.slice(1) === match.slice(1).toLowerCase()) {
        return replacement.charAt(0).toUpperCase() + replacement.slice(1);
      }
      if (match === match.toUpperCase()) {
        return replacement.toUpperCase();
      }
      return replacement;
    });
  }

  // Ensure standard capitalized acronyms remain uppercase
  const acronyms = [
    "ERD",
    "BPMN",
    "API",
    "REST",
    "GraphQL",
    "CI/CD",
    "SSL",
    "PRD",
    "ROAS",
    "UI/UX",
    "JSON",
    "HTTP",
    "HTTPS",
    "ADR",
    "ADRs",
    "E2E",
    "MVP",
    "Docker",
    "SQL",
    "NoSQL",
  ];
  for (const ac of acronyms) {
    const regex = new RegExp(`\\b${ac}\\b`, "gi");
    cleaned = cleaned.replace(regex, ac);
  }

  return cleaned.trim();
}

/**
 * Post-process translated text for English engineering portfolio standards
 */
export function postProcessEnglish(text: string, fieldType?: string): string {
  let cleaned = text;

  // Handle phase prefix if field is phase
  if (fieldType === "phase" || /^(?:FASE|TAHAP)\s+[IVX\d]+/i.test(cleaned)) {
    for (const [pattern, replacement] of PHASE_ID_TO_EN) {
      if (pattern.test(cleaned)) {
        cleaned = cleaned.replace(pattern, replacement);
        break;
      }
    }
  }

  // Acronym standard preservation
  const acronyms = [
    "ERD",
    "BPMN",
    "API",
    "REST",
    "GraphQL",
    "CI/CD",
    "SSL",
    "PRD",
    "ROAS",
    "UI/UX",
    "JSON",
    "HTTP",
    "HTTPS",
    "ADR",
    "ADRs",
    "E2E",
    "MVP",
    "Docker",
    "SQL",
    "NoSQL",
  ];
  for (const ac of acronyms) {
    const regex = new RegExp(`\\b${ac}\\b`, "gi");
    cleaned = cleaned.replace(regex, ac);
  }

  return cleaned.trim();
}

/**
 * Call Gemini AI model for state-of-the-art context-aware translation
 */
async function translateWithGemini(
  text: string,
  sourceLang: "en" | "id",
  targetLang: "en" | "id",
  fieldType?: string,
  clientApiKey?: string
): Promise<string> {
  const apiKey =
    clientApiKey ||
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("No Gemini API key available");
  }

  const isToId = targetLang === "id";
  const systemPrompt = isToId
    ? `You are an elite bilingual technical translator and software systems architect specializing in high-end technology portfolios.
Translate the following software engineering / system architecture text from English into Indonesian.
Rules:
1. Adhere strictly to formal Indonesian EYD (Ejaan Bahasa Indonesia yang Disempurnakan) and KBBI standards.
2. Use sophisticated, accurate Indonesian technical terms (e.g. 'arsitektur sistem', 'skema basis data', 'pelingkupan', 'alur kerja', 'hasil luaran', 'pengujian terpadu', 'penerapan produksi', 'analisis', 'kualitas').
3. Keep standard industry tech acronyms uppercase (ERD, BPMN, API, CI/CD, SSL, PRD, REST, GraphQL, UI/UX, ADR).
4. If the field is a phase name (e.g. 'PHASE I: ...'), translate to 'FASE I: ...'.
5. Preserve any HTML tags like <p>, <strong>, <em>, <ul>, <li>, <code> exactly without altering tag structure.
6. Return ONLY the translated string without any introductory remarks, markdown code fences, or surrounding quotes.`
    : `You are an elite bilingual technical translator and software systems architect specializing in high-end technology portfolios.
Translate the following software engineering / system architecture text from Indonesian into English.
Rules:
1. Use modern, authoritative Silicon Valley / top-tier software engineering vocabulary (precise, punchy, elegant).
2. If the field is a phase name (e.g. 'FASE I: ...'), translate to 'PHASE I: ...'.
3. Keep standard industry tech acronyms uppercase (ERD, BPMN, API, CI/CD, SSL, PRD, REST, GraphQL, UI/UX, ADR).
4. Preserve any HTML tags like <p>, <strong>, <em>, <ul>, <li>, <code> exactly without altering tag structure.
5. Return ONLY the translated string without any introductory remarks, markdown code fences, or surrounding quotes.`;

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: `${systemPrompt}\n\nField Context: ${fieldType || "general"}\nText to translate:\n${text}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 2048,
    },
  };

  const models = ["gemini-2.5-flash", "gemini-1.5-flash"];
  let lastError: any = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (res.ok) {
        const json = await res.json();
        const candidate = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidate) {
          return candidate.trim();
        }
      } else {
        lastError = await res.text();
      }
    } catch (err: any) {
      lastError = err.message;
    }
  }

  throw new Error(`Gemini translation failed: ${lastError || "Unknown error"}`);
}

/**
 * Free Neural translation via Google Translate gtx service with HTML protection
 */
async function translateWithNeuralService(
  text: string,
  sourceLang: "en" | "id",
  targetLang: "en" | "id"
): Promise<string> {
  const { text: protectedText, restore } = protectHtmlTags(text);

  // Attempt 1: Google Translate GTX endpoint
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(
      protectedText
    )}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const rawTranslated = data[0].map((item: any) => item[0] || "").join("");
        return restore(rawTranslated);
      }
    }
  } catch (err) {
    console.warn("Primary neural service error, trying fallback:", err);
  }

  // Attempt 2: MyMemory Free API fallback
  try {
    const myMemoryUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      protectedText
    )}&langpair=${sourceLang}|${targetLang}`;
    const mmRes = await fetch(myMemoryUrl);
    if (mmRes.ok) {
      const mmData = await mmRes.json();
      if (mmData?.responseData?.translatedText) {
        return restore(mmData.responseData.translatedText);
      }
    }
  } catch (err) {
    console.warn("Secondary neural service error:", err);
  }

  throw new Error("Semua layanan penerjemah neural sedang sibuk. Silakan coba sesaat lagi.");
}

/**
 * Primary translation entry point for a single text
 */
export async function translateText({
  text,
  sourceLang,
  targetLang,
  fieldType,
  apiKey,
}: TranslateOptions): Promise<TranslateResult> {
  const trimmed = text.trim();
  if (!trimmed || trimmed === "<p></p>") {
    return { translatedText: text, sourceEngine: "neural_eyd" };
  }

  // 1. Attempt Gemini translation if key is present or requested
  const hasGeminiKey = Boolean(
    apiKey ||
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY
  );

  if (hasGeminiKey) {
    try {
      const geminiResult = await translateWithGemini(
        trimmed,
        sourceLang,
        targetLang,
        fieldType,
        apiKey
      );

      const finalResult =
        targetLang === "id"
          ? postProcessIndonesianEyd(geminiResult, fieldType)
          : postProcessEnglish(geminiResult, fieldType);

      return {
        translatedText: finalResult,
        sourceEngine: "gemini",
      };
    } catch (geminiError) {
      console.warn("Gemini translation error, falling back to neural translation:", geminiError);
    }
  }

  // 2. Fallback to free Neural Translation + EYD / Engineering Post-Processor
  try {
    const neuralResult = await translateWithNeuralService(trimmed, sourceLang, targetLang);
    const finalResult =
      targetLang === "id"
        ? postProcessIndonesianEyd(neuralResult, fieldType)
        : postProcessEnglish(neuralResult, fieldType);

    return {
      translatedText: finalResult,
      sourceEngine: "neural_eyd",
    };
  } catch (error: any) {
    console.error("Neural translation fallback failed:", error);
    throw new Error(`Gagal menerjemahkan teks: ${error.message}`);
  }
}

/**
 * Batch translation utility: Packs multiple fields into a single combined request to avoid rate limits
 */
export async function batchTranslate({
  items,
  sourceLang,
  targetLang,
  apiKey,
}: {
  items: Array<{ key: string; text: string; fieldType?: TranslateOptions["fieldType"] }>;
  sourceLang: "en" | "id";
  targetLang: "en" | "id";
  apiKey?: string;
}): Promise<{
  translations: Record<string, string>;
  sourceEngine: "gemini" | "neural_eyd";
}> {
  const translations: Record<string, string> = {};

  // Filter out empty items
  const activeItems = items.filter(
    (i) => i.text && i.text.trim() && i.text.trim() !== "<p></p>"
  );

  if (activeItems.length === 0) {
    items.forEach((i) => {
      translations[i.key] = i.text;
    });
    return { translations, sourceEngine: "neural_eyd" };
  }

  const DELIMITER = "\n[[__HORIZON_SPLIT__]]\n";
  const combinedText = activeItems.map((i) => i.text.trim()).join(DELIMITER);

  try {
    const res = await translateText({
      text: combinedText,
      sourceLang,
      targetLang,
      fieldType: "batch",
      apiKey,
    });

    const translatedParts = res.translatedText
      .split(/\[\[__HORIZON_SPLIT__\]\]/i)
      .map((s) => s.trim());

    activeItems.forEach((item, idx) => {
      let part = translatedParts[idx] !== undefined ? translatedParts[idx] : item.text;
      // Post process each part with its fieldType
      part =
        targetLang === "id"
          ? postProcessIndonesianEyd(part, item.fieldType)
          : postProcessEnglish(part, item.fieldType);

      translations[item.key] = part;
    });

    // Populate unmodified empty items
    items.forEach((i) => {
      if (!(i.key in translations)) {
        translations[i.key] = i.text;
      }
    });

    return { translations, sourceEngine: res.sourceEngine };
  } catch (err) {
    console.warn("Combined batch translation failed, falling back to sequential:", err);
    // Fallback: translate items one by one sequentially with slight delay
    let usedEngine: "gemini" | "neural_eyd" = "neural_eyd";
    for (const item of activeItems) {
      try {
        const single = await translateText({
          text: item.text,
          sourceLang,
          targetLang,
          fieldType: item.fieldType,
          apiKey,
        });
        translations[item.key] = single.translatedText;
        if (single.sourceEngine === "gemini") usedEngine = "gemini";
        await new Promise((r) => setTimeout(r, 200));
      } catch (e) {
        translations[item.key] = item.text;
      }
    }
    items.forEach((i) => {
      if (!(i.key in translations)) translations[i.key] = i.text;
    });
    return { translations, sourceEngine: usedEngine };
  }
}

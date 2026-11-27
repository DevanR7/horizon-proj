/**
 * Utilitas Parser dan Struktur Data Studi Kasus Rekayasa Perangkat Lunak
 * Mendukung format terstruktur (The 4-Pillar Engineering Architecture)
 * sekaligus 100% backward-compatible dengan konten HTML/Markdown lama.
 */

export interface ProjectVitals {
  role?: string;
  timeline?: string;
  clientOrContext?: string;
  targetPlatform?: string;
  deliverables?: string[];
}

export interface StructuredCaseStudy {
  vitals?: ProjectVitals;
  problemStatement?: string;
  architecture?: string;
  challenges?: string;
  impact?: string;
  keyLearnings?: string;
  freeform?: string;
}

export interface ParsedCaseStudyResult {
  vitals: ProjectVitals;
  problemStatement?: string;
  architecture?: string;
  challenges?: string;
  impact?: string;
  keyLearnings?: string;
  rawContent?: string;
  isStructured: boolean;
}

/**
 * Parser cerdas untuk konten detail proyek.
 * Mendeteksi apakah konten adalah JSON terstruktur atau teks biasa/HTML lama.
 */
export function parseProjectCaseStudy(
  fullDesc?: string | null,
  fallbackMeta?: {
    category?: string | null;
    techStack?: string[] | null;
    metric?: string | null;
  }
): ParsedCaseStudyResult {
  // Fallback vitals default yang kontekstual dan elegan
  const defaultVitals: ProjectVitals = {
    role: "Full-Stack Software Engineer & Systems Architect",
    timeline: "Siklus Rilis Aktif",
    clientOrContext: fallbackMeta?.category || "Arsitektur Web Platform",
    targetPlatform: "Cloud Native, Responsive Web & REST API",
    deliverables: fallbackMeta?.techStack?.slice(0, 4) || ["Arsitektur Sistem", "Database", "UI/UX"],
  };

  if (!fullDesc || !fullDesc.trim()) {
    return {
      vitals: defaultVitals,
      rawContent: "",
      isStructured: false,
    };
  }

  const trimmed = fullDesc.trim();

  // 1. Uji apakah konten merupakan format JSON terstruktur
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    try {
      const parsed: StructuredCaseStudy = JSON.parse(trimmed);
      if (
        parsed.problemStatement ||
        parsed.architecture ||
        parsed.challenges ||
        parsed.impact ||
        parsed.vitals
      ) {
        return {
          vitals: {
            role: parsed.vitals?.role || defaultVitals.role,
            timeline: parsed.vitals?.timeline || defaultVitals.timeline,
            clientOrContext: parsed.vitals?.clientOrContext || defaultVitals.clientOrContext,
            targetPlatform: parsed.vitals?.targetPlatform || defaultVitals.targetPlatform,
            deliverables:
              parsed.vitals?.deliverables && parsed.vitals.deliverables.length > 0
                ? parsed.vitals.deliverables
                : defaultVitals.deliverables,
          },
          problemStatement: parsed.problemStatement,
          architecture: parsed.architecture,
          challenges: parsed.challenges,
          impact: parsed.impact,
          keyLearnings: parsed.keyLearnings,
          rawContent: parsed.freeform || "",
          isStructured: true,
        };
      }
    } catch {
      // JSON parse gagal, lanjutkan ke fallback teks mentah
    }
  }

  // 2. Fallback: Konten HTML atau Markdown biasa (100% Backward Compatible)
  return {
    vitals: defaultVitals,
    rawContent: fullDesc,
    isStructured: false,
  };
}

/**
 * Serializer untuk menyimpan data studi kasus terstruktur ke string Text database
 */
export function serializeProjectCaseStudy(data: StructuredCaseStudy): string {
  return JSON.stringify(data);
}

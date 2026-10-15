import {
  Search,
  Code,
  Zap,
  Rocket,
  Compass,
  ShieldCheck,
  Layers,
  Workflow,
  FileText,
  Activity,
  Server,
  Database,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  Search,
  Code,
  Zap,
  Rocket,
  Compass,
  ShieldCheck,
  Layers,
  Workflow,
  FileText,
  Activity,
  Server,
  Database,
  Sparkles,
  Cpu: Server,
};

export function getStepIcon(iconName?: string | null, stepNumber?: string): LucideIcon {
  if (iconName && ICON_MAP[iconName]) {
    return ICON_MAP[iconName];
  }
  if (stepNumber === "01") return Search;
  if (stepNumber === "02") return Code;
  if (stepNumber === "03") return Zap;
  if (stepNumber === "04") return Rocket;
  return Search;
}

export function parseStepPreviewData(previewData?: string | null) {
  if (!previewData) return null;
  try {
    return JSON.parse(previewData);
  } catch {
    return { rawText: previewData };
  }
}

import type { PageHeaderItem } from "@/lib/page-headers-types";

export type ProcessViewMode = "timeline" | "studio" | "matrix";

export interface ProcessFlowStep {
  id?: number;
  stepNumber: string;
  title: string;
  titleId?: string | null;
  phase: string;
  phaseId?: string | null;
  desc: string;
  descId?: string | null;
  deliverable: string;
  deliverableId?: string | null;
  tags?: string | null;
  tagsId?: string | null;
  iconName?: string | null;
  previewType?: string | null;
  previewData?: string | null;
}

export interface ProcessFlowClientProps {
  steps: ProcessFlowStep[];
  header?: PageHeaderItem;
}

export interface DynamicSpecData {
  category?: string;
  categoryId?: string;
  milestone?: string;
  milestoneId?: string;
  practices?: string[];
  practicesId?: string[];
  tooling?: string[];
  exitCriteria?: string;
  exitCriteriaId?: string;
  inputs?: string;
  inputsId?: string;
  rawText?: string;
}

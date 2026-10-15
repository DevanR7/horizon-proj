export interface PillarItem {
  id: number;
  title: string;
  description: string;
  specs: string;
  iconName: string | null;
  order: number;
}

export interface StepItem {
  id: number;
  stepNumber: string;
  title: string;
  titleId?: string | null;
  phase: string;
  phaseId?: string | null;
  description: string;
  descriptionId?: string | null;
  deliverable: string;
  deliverableId?: string | null;
  tags?: string | null;
  tagsId?: string | null;
  previewType?: string | null;
  previewData?: string | null;
  iconName: string | null;
  order: number;
}

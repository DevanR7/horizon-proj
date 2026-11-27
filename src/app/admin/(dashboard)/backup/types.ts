export interface EntityCounts {
  profile: number;
  projects: number;
  experiences: number;
  certifications: number;
  activities: number;
  skills: number;
  metrics: number;
  partners: number;
  pillars: number;
  processSteps: number;
  faqs: number;
  exploreCards: number;
  pageHeaders: number;
  resumes: number;
  messages: number;
}

export interface BackupDataPayload {
  version: "1.0";
  system: "Horizon CMS Portfolio";
  exportedAt: string;
  exportedBy: string;
  summary: Partial<EntityCounts>;
  data: {
    profile?: any;
    projects?: any[];
    experiences?: any[];
    certifications?: any[];
    activities?: any[];
    skills?: any[];
    metrics?: any[];
    partners?: any[];
    pillars?: any[];
    processSteps?: any[];
    faqs?: any[];
    exploreCards?: any[];
    pageHeaders?: any[];
    resumes?: any[];
    messages?: any[];
  };
}

export type RestoreMode = "merge" | "replace";

export interface RestorePreviewSummary {
  version: string;
  exportedAt: string;
  exportedBy: string;
  counts: Record<string, number>;
  totalRecords: number;
}

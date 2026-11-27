export type ProjectViewMode = "bento" | "grid" | "matrix";

export interface ProjectCardData {
  id: string;
  slug?: string;
  title: string;
  category: string;
  type?: "web" | "ui" | "system";
  metric: string;
  description: string;
  fullDesc?: string | null;
  techStack: string[];
  image: string;
  images?: string[];
  demoUrl?: string | null;
  repoUrl?: string | null;
  videoUrl?: string | null;
  isFeatured?: boolean;
}

export interface ProjectsGridProps {
  projects: ProjectCardData[];
}

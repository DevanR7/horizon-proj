export interface FaqItemDTO {
  id: number;
  question: string;
  questionId?: string | null;
  answer: string;
  answerId?: string | null;
  category?: string | null;
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

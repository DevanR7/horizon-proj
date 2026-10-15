export interface MessageItem {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: Date | string;
}

export type FilterTab = "ALL" | "UNREAD" | "READ";
export type SortOrder = "NEWEST" | "OLDEST";

export interface ReplyTemplate {
  id: string;
  title: string;
  badge: string;
  description: string;
  getSubject: (msg: MessageItem) => string;
  getBody: (msg: MessageItem) => string;
}

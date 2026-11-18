export interface ExploreCardItem {
  id: number;
  title: string;
  titleId?: string | null;
  description: string;
  descriptionId?: string | null;
  href: string;
  iconName?: string | null;
  badgeText?: string | null;
  badgeTextId?: string | null;
  buttonText?: string | null;
  buttonTextId?: string | null;
  glowColor?: string | null;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

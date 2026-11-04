import { ItemCategory } from '@prisma/client';

export const BOOKABLE_CATEGORIES = [
  ItemCategory.SEATING,
  ItemCategory.SEAT,
] as const;

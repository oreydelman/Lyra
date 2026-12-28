import type { CategoryType, DefaultCategoryKey, PresetColor } from '@lyra/shared';

export interface CategoryDto {
  _id: string;
  key?: DefaultCategoryKey;
  name: string;
  type: CategoryType;
  color: PresetColor;
  icon: string;
  // The umbrella this category sits under.
  parentId?: string | null;
  // Umbrellas only: whether anything is saved on the umbrella itself, outside its subs.
  hasGeneralExpenses?: boolean;
  usageCount?: number;
  isFrequent?: boolean;
}

export type CreatableCategoryType = Extract<CategoryType, 'Expense' | 'Income'>;

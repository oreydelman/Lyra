import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';

export const makeCategory = (
  _id: string,
  overrides: Partial<CategoryDto> = {}
): CategoryDto => ({
  _id,
  name: _id,
  type: 'Expense',
  color: '#e91e63' as CategoryDto['color'],
  icon: 'Favorite',
  parentId: null,
  ...overrides,
});

export const makeBudget = (categoryId: string, limit: number): BudgetDto => ({
  _id: `budget-${categoryId}`,
  userId: 'user',
  categoryId,
  year: 2026,
  month: 12,
  limit,
  createdAt: '',
  updatedAt: '',
});

// Two umbrellas, each with a sub called gifts, and a regular category.
export const CATEGORIES = [
  makeCategory('regular'),
  makeCategory('lisa-gifts', { name: 'gifts', parentId: 'lisa' }),
  makeCategory('mom'),
  makeCategory('lisa'),
  makeCategory('lisa-dates', { name: 'dates', parentId: 'lisa' }),
  makeCategory('mom-gifts', { name: 'gifts', parentId: 'mom' }),
];

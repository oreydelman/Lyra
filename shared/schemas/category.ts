import { z } from 'zod';

import { DEFAULT_CATEGORY_KEYS } from '../types/defaultCategories';
import { MAX_CATEGORY_NAME_LENGTH } from '../utils/categoryTree';
import { nameSchema, objectIdSchema } from './common';

export const CreateCategorySchema = z.object({
  name: nameSchema(MAX_CATEGORY_NAME_LENGTH),
  type: z.enum(['Income', 'Expense', 'Savings']),
  icon: z.string().optional(),
  color: z.string().optional(),
  key: z.enum(DEFAULT_CATEGORY_KEYS).optional(),
});

export type CreateCategoryDTO = z.infer<typeof CreateCategorySchema>;
export type CategoryType = CreateCategoryDTO['type'];

export const UpdateCategorySchema = CreateCategorySchema.partial();

export type UpdateCategoryDTO = z.infer<typeof UpdateCategorySchema>;

export const MAX_SUBS_PER_REQUEST = 20;

// When the umbrella already has a budget, one sub must be named to receive it (budgetTo is its
// place in the list). Without it the request is refused, so a budget is never lost quietly.
export const AddSubCategoriesSchema = z
  .object({
    subs: z
      .array(
        z.object({
          name: nameSchema(MAX_CATEGORY_NAME_LENGTH),
          icon: z.string().optional(),
        })
      )
      .min(1, 'validation.required')
      .max(MAX_SUBS_PER_REQUEST),
    budgetTo: z.number().int().min(0).optional(),
  })
  .refine(data => data.budgetTo === undefined || data.budgetTo < data.subs.length, {
    path: ['budgetTo'],
    message: 'validation.required',
  });

export type AddSubCategoriesDTO = z.infer<typeof AddSubCategoriesSchema>;

export const MoveCategorySchema = z.object({
  // Null takes the category out of its umbrella.
  parentId: objectIdSchema.nullable(),
  takesUmbrellaBudget: z.boolean().optional(),
});

export type MoveCategoryDTO = z.infer<typeof MoveCategorySchema>;

export const ReplaceCategorySchema = CreateCategorySchema.pick({
  name: true,
  icon: true,
  color: true,
});

export type ReplaceCategoryDTO = z.infer<typeof ReplaceCategorySchema>;

export const DeleteCategoryQuerySchema = z.object({
  moveTo: objectIdSchema.optional(),
  freeSubs: z
    .enum(['true', 'false'])
    .optional()
    .transform(value => value === 'true'),
});

export type DeleteCategoryQuery = z.infer<typeof DeleteCategoryQuerySchema>;

export const MAX_EXPENSES_PER_MOVE = 200;

export const MoveExpensesSchema = z.object({
  transactionIds: z.array(objectIdSchema).min(1).max(MAX_EXPENSES_PER_MOVE),
  toCategoryId: objectIdSchema,
});

export type MoveExpensesDTO = z.infer<typeof MoveExpensesSchema>;

export const ListMovableExpensesQuerySchema = z.object({
  skip: z
    .string()
    .regex(/^\d{1,7}$/)
    .optional()
    .transform(value => (value ? parseInt(value, 10) : 0)),
});

export type ListMovableExpensesQuery = z.infer<typeof ListMovableExpensesQuerySchema>;

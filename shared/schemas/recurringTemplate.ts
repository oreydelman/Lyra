import { z } from 'zod';

import { MAX_INSTALLMENTS, MIN_INSTALLMENTS } from '../utils/installments';
import { nameSchema, objectIdSchema, positiveAmountSchema } from './common';
import { FixedExpenseDetailsSchema, RECURRING_FREQUENCIES } from './fixedExpense';

const BaseRecurringTemplateSchema = FixedExpenseDetailsSchema.extend({
  // Recurrence rules
  frequency: z.enum(RECURRING_FREQUENCIES),
  dayOfMonth: z.number().int().min(1).max(31),
  startDate: z.string(),
  endDate: z.string().optional(),

  // TX blueprint
  name: nameSchema(50).optional(),
  note: z.string().max(200, 'validation.noteTooLong').trim().optional(),
  type: z.enum(['Income', 'Expense', 'Transfer']),
  amount: positiveAmountSchema,
  belongToPreviousMonth: z.boolean().optional(),

  // Conditional refs — all optional at schema level; service validates based on type
  categoryId: objectIdSchema.optional(),
  accountId: objectIdSchema.optional(),
  paymentMethodId: objectIdSchema.optional(),
  fromAccountId: objectIdSchema.optional(),
  toAccountId: objectIdSchema.optional(),
});

export const CreateRecurringTemplateSchema = BaseRecurringTemplateSchema.extend({
  // Makes the series a fixed number of payments; its end date follows from the count.
  installmentCount: z.number().int().min(MIN_INSTALLMENTS).max(MAX_INSTALLMENTS).optional(),
}).superRefine((data, ctx) => {
  if (data.endDate && new Date(data.endDate) <= new Date(data.startDate)) {
    ctx.addIssue({ path: ['endDate'], code: 'custom', message: 'validation.endDateAfterStart' });
  }

  if (data.installmentCount && (data.type !== 'Expense' || data.frequency !== 'Monthly')) {
    ctx.addIssue({
      path: ['installmentCount'],
      code: 'custom',
      message: 'validation.installmentsMonthlyExpense',
    });
  }
});

export type CreateRecurringTemplateDTO = z.infer<typeof CreateRecurringTemplateSchema>;

export const UpdateRecurringTemplateSchema = BaseRecurringTemplateSchema.partial().superRefine(
  (data, ctx) => {
    if (data.startDate && data.endDate && new Date(data.endDate) <= new Date(data.startDate)) {
      ctx.addIssue({ path: ['endDate'], code: 'custom', message: 'validation.endDateAfterStart' });
    }
  }
);

export type UpdateRecurringTemplateDTO = z.infer<typeof UpdateRecurringTemplateSchema>;

// The month the row stands for, which differs from its date once the row was moved to another month.
export const DeactivateFromSchema = z.object({
  fromDate: z.string().min(1),
  occurrenceDate: z.string().min(1).optional(),
});

export type DeactivateFromDTO = z.infer<typeof DeactivateFromSchema>;

export const SplitRecurringTemplateSchema = BaseRecurringTemplateSchema.partial()
  .extend({ fromDate: z.string().min(1), occurrenceDate: z.string().min(1).optional() })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && new Date(data.endDate) <= new Date(data.startDate)) {
      ctx.addIssue({ path: ['endDate'], code: 'custom', message: 'validation.endDateAfterStart' });
    }
  });

export type SplitRecurringTemplateDTO = z.infer<typeof SplitRecurringTemplateSchema>;

// Null means the series goes on with no end.
export const SetSeriesEndSchema = z.object({
  endDate: z
    .string()
    .refine(value => !Number.isNaN(Date.parse(value)), 'validation.invalidDate')
    .nullable(),
});

export type SetSeriesEndDTO = z.infer<typeof SetSeriesEndSchema>;

export const SkipRecurringOccurrenceSchema = z.object({
  occurrenceDate: z.string().min(1),
});

export type SkipRecurringOccurrenceDTO = z.infer<typeof SkipRecurringOccurrenceSchema>;

export const MaterializeRecurringOccurrenceSchema = z.object({
  occurrenceDate: z.string().min(1),
  date: z.string().optional(),
  name: nameSchema(50).optional(),
  note: z.string().max(200, 'validation.noteTooLong').trim().optional(),
  type: z.enum(['Income', 'Expense', 'Transfer']).optional(),
  amount: positiveAmountSchema.optional(),
  belongToPreviousMonth: z.boolean().optional(),
  categoryId: objectIdSchema.optional(),
  accountId: objectIdSchema.optional(),
  paymentMethodId: objectIdSchema.optional(),
  fromAccountId: objectIdSchema.optional(),
  toAccountId: objectIdSchema.optional(),
});

export type MaterializeRecurringOccurrenceDTO = z.infer<typeof MaterializeRecurringOccurrenceSchema>;

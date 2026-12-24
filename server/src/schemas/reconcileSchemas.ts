import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'validation.invalidId');
const isoDaySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'validation.invalidDate');

const fileRowSchema = z.object({
  date: isoDaySchema,
  name: z.string(),
  amount: z.number(),
  card: z.string().nullable(),
  statementDate: isoDaySchema.optional(),
  isPending: z.boolean().optional(),
});

export const CompareStatementsSchema = z
  .object({
    cardId: objectIdSchema.optional(),
    rows: z.array(fileRowSchema).max(1000).default([]),
    bankRows: z.array(fileRowSchema).max(1000).default([]),
  })
  .refine(data => data.rows.length + data.bankRows.length > 0, {
    message: 'validation.required',
    path: ['rows'],
  });

export type CompareStatementsDTO = z.infer<typeof CompareStatementsSchema>;

export const ApplyReconcileSchema = z
  .object({
    rows: z
      .array(
        z.object({
          date: isoDaySchema,
          originalDate: isoDaySchema,
          name: z.string(),
          amount: z.number(),
          paymentMethodId: objectIdSchema.nullable().optional(),
          categoryId: objectIdSchema.optional(),
        })
      )
      .max(500)
      .default([]),
    deletes: z.array(objectIdSchema).max(500).default([]),
    moves: z.array(objectIdSchema).max(500).default([]),
    updates: z
      .array(
        z.object({
          id: objectIdSchema,
          amount: z.number().positive().optional(),
          date: isoDaySchema.optional(),
        })
      )
      .max(500)
      .default([]),
  })
  .refine(
    data => data.rows.length + data.deletes.length + data.moves.length + data.updates.length > 0,
    { message: 'validation.required', path: ['rows'] }
  );

export type ApplyReconcileDTO = z.infer<typeof ApplyReconcileSchema>;

export const AddBalancingEntrySchema = z.object({
  amount: z
    .number()
    .refine(value => value !== 0 && Math.abs(value) <= 100_000_000, 'validation.invalidAmount'),
  name: z.string().trim().min(1).max(50),
});

export type AddBalancingEntryDTO = z.infer<typeof AddBalancingEntrySchema>;

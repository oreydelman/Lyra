import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'validation.invalidId');
const isoDaySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'validation.invalidDate');

export const CompareStatementsSchema = z.object({
  cardId: objectIdSchema.optional(),
  rows: z
    .array(
      z.object({
        date: isoDaySchema,
        name: z.string(),
        amount: z.number(),
        card: z.string().nullable(),
        statementDate: isoDaySchema.optional(),
      })
    )
    .min(1)
    .max(1000),
});

export type CompareStatementsDTO = z.infer<typeof CompareStatementsSchema>;

export const AddReconciledRowsSchema = z.object({
  rows: z
    .array(
      z.object({
        date: isoDaySchema,
        originalDate: isoDaySchema,
        name: z.string(),
        amount: z.number(),
        paymentMethodId: objectIdSchema,
        categoryId: objectIdSchema.optional(),
      })
    )
    .min(1)
    .max(500),
});

export type AddReconciledRowsDTO = z.infer<typeof AddReconciledRowsSchema>;

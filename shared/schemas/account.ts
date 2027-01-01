import { z } from 'zod';

import { DEFAULT_ACCOUNT_KEYS } from '../types/defaultAccounts';
import { nameSchema } from './common';

const balanceSchema = z
  .number({
    required_error: 'validation.required',
    invalid_type_error: 'validation.invalidNumber',
  })
  .refine((v) => v >= -999_999_999 && v <= 999_999_999, {
    message: 'validation.amountOutOfRange',
  });

// How far below zero the bank lets the account go. Empty means the person didn't say.
const overdraftLimitSchema = z
  .number({ invalid_type_error: 'validation.invalidNumber' })
  .min(0, 'validation.amountOutOfRange')
  .max(999_999_999, 'validation.amountOutOfRange')
  .nullish();

export const CreateAccountSchema = z.object({
  name: nameSchema(40),
  balance: balanceSchema,
  overdraftLimit: overdraftLimitSchema,
  institution: z.string().max(50).trim().optional(),
  accountNumber: z
    .string()
    .regex(/^\d+$/, 'validation.accountNumberInvalid')
    .max(20, 'validation.accountNumberTooLong')
    .optional(),
  icon: z.string().optional(),
  currency: z.string().optional(),
  isPrimary: z.boolean().optional(),
  key: z.enum(DEFAULT_ACCOUNT_KEYS).optional(),
});

export type CreateAccountDTO = z.infer<typeof CreateAccountSchema>;

export const UpdateAccountSchema = CreateAccountSchema.partial().superRefine((data, ctx) => {
  if (Object.keys(data).length === 0) {
    ctx.addIssue({
      code: 'custom',
      message: 'validation.required',
    });
  }
});

export type UpdateAccountDTO = z.infer<typeof UpdateAccountSchema>;

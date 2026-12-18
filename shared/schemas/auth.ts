import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const EMAIL_MAX_LENGTH = 254;
export const AUTH_CODE_LENGTH = 6;
export const AUTH_NAME_MAX_LENGTH = 60;

// Printable ASCII only: look-alike Unicode letters must never reach the unique email index.
const PRINTABLE_ASCII = /^[\x21-\x7e]+$/;

export const normalizeEmail = (raw: string) => raw.trim().toLowerCase();

export const authEmailSchema = z
  .string({
    required_error: 'auth.validation.emailRequired',
    invalid_type_error: 'auth.validation.emailInvalid',
  })
  .max(EMAIL_MAX_LENGTH + 64, 'auth.validation.emailInvalid')
  .transform(normalizeEmail)
  .pipe(
    z
      .string()
      .min(1, 'auth.validation.emailRequired')
      .max(EMAIL_MAX_LENGTH, 'auth.validation.emailInvalid')
      .regex(PRINTABLE_ASCII, 'auth.validation.emailInvalid')
      .email('auth.validation.emailInvalid')
  );

export const authPasswordSchema = z
  .string({
    required_error: 'auth.validation.passwordRequired',
    invalid_type_error: 'auth.validation.passwordRequired',
  })
  .min(PASSWORD_MIN_LENGTH, 'auth.validation.passwordTooShort')
  .max(PASSWORD_MAX_LENGTH, 'auth.validation.passwordTooLong');

export const authCodeSchema = z
  .string({
    required_error: 'auth.validation.codeRequired',
    invalid_type_error: 'auth.validation.codeInvalid',
  })
  .regex(new RegExp(`^\\d{${AUTH_CODE_LENGTH}}$`), 'auth.validation.codeInvalid');

export const authNameSchema = z
  .string({
    required_error: 'auth.validation.nameRequired',
    invalid_type_error: 'auth.validation.nameRequired',
  })
  .trim()
  .min(1, 'auth.validation.nameRequired')
  .max(AUTH_NAME_MAX_LENGTH, 'auth.validation.nameTooLong');

export const isPasswordSameAsEmail = (password: string, email: string) =>
  password.trim().toLowerCase() === normalizeEmail(email);

const rejectPasswordEqualToEmail = <T extends { email: string; password: string }>(
  value: T,
  ctx: z.RefinementCtx
) => {
  if (isPasswordSameAsEmail(value.password, value.email)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['password'],
      message: 'auth.validation.passwordIsEmail',
    });
  }
};

export const signupStartSchema = z
  .object({
    email: authEmailSchema,
    name: authNameSchema,
    password: authPasswordSchema,
  })
  .strict()
  .superRefine(rejectPasswordEqualToEmail);

export const emailOnlySchema = z.object({ email: authEmailSchema }).strict();

export const emailCodeSchema = z.object({ email: authEmailSchema, code: authCodeSchema }).strict();

export const signupLinkSchema = z
  .object({ email: authEmailSchema, code: authCodeSchema, attachPassword: z.boolean() })
  .strict();

export const passwordLoginSchema = z
  .object({
    email: authEmailSchema,
    password: z
      .string({ required_error: 'auth.validation.passwordRequired' })
      .min(1, 'auth.validation.passwordRequired')
      .max(PASSWORD_MAX_LENGTH, 'auth.validation.passwordTooLong'),
  })
  .strict();

export const passwordResetSchema = z
  .object({ email: authEmailSchema, code: authCodeSchema, password: authPasswordSchema })
  .strict()
  .superRefine(rejectPasswordEqualToEmail);

export const setPasswordSchema = z
  .object({ password: authPasswordSchema, code: authCodeSchema.optional() })
  .strict();

export type SignupStartDto = z.infer<typeof signupStartSchema>;
export type EmailCodeDto = z.infer<typeof emailCodeSchema>;
export type SignupLinkDto = z.infer<typeof signupLinkSchema>;
export type PasswordLoginDto = z.infer<typeof passwordLoginSchema>;
export type PasswordResetDto = z.infer<typeof passwordResetSchema>;
export type SetPasswordDto = z.infer<typeof setPasswordSchema>;

// Name suggested from the email: the local part up to the first digit or symbol ("or.eydelma242" gives "or").
export const suggestNameFromEmail = (email: string) => {
  const localPart = email.trim().split('@')[0] ?? '';
  const match = localPart.match(/^\p{L}+/u);

  return match ? match[0].toLowerCase() : '';
};

export const AUTH_ERROR_CODES = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  INVALID_CODE: 'INVALID_CODE',
  CODE_EXPIRED: 'CODE_EXPIRED',
  TOO_MANY_ATTEMPTS: 'TOO_MANY_ATTEMPTS',
  RATE_LIMITED: 'RATE_LIMITED',
  EMAIL_SEND_FAILED: 'EMAIL_SEND_FAILED',
  RECENT_LOGIN_REQUIRED: 'RECENT_LOGIN_REQUIRED',
  GOOGLE_EMAIL_NOT_VERIFIED: 'GOOGLE_EMAIL_NOT_VERIFIED',
  INVALID_INPUT: 'INVALID_INPUT',
} as const;

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES];

import { AUTH_CODE_LENGTH, AUTH_ERROR_CODES } from '@lyra/shared';

import { equalHashes, generateNumericCode, hashAuthCode } from '../auth/secrets';
import { ApiError } from '../errors/ApiError';
import { AuthCodePurpose, IAuthCode } from '../models/AuthCode';
import {
  consumeCode,
  deleteCodeById,
  findCode,
  incrementAttemptsBelow,
  markVerifiedOnce,
  upsertCode,
} from '../repositories/authCodeRepository';
import { isDuplicateKeyError } from '../utils/mongoErrors';
import { EmailLocale, sendAuthCodeEmail } from './authEmailService';

export const CODE_TTL_SECONDS = 10 * 60;
export const RESEND_COOLDOWN_SECONDS = 60;
export const MAX_CODE_ATTEMPTS = 5;

interface IssueCodeInput {
  purpose: AuthCodePurpose;
  email: string;
  locale: EmailLocale;
  pendingSignup?: IAuthCode['pendingSignup'];
  // A decoy is stored but never emailed: unknown emails then behave exactly like known ones.
  sendEmail?: boolean;
  now?: number;
}

export interface IssuedCode {
  expiresInSeconds: number;
  resendInSeconds: number;
}

const assertResendAllowed = (existing: IAuthCode | null, now: number) => {
  if (!existing) {
    return;
  }

  const elapsedSeconds = Math.floor((now - existing.lastSentAt.getTime()) / 1000);

  if (elapsedSeconds < RESEND_COOLDOWN_SECONDS) {
    throw ApiError.tooManyRequests(AUTH_ERROR_CODES.RATE_LIMITED, {
      retryAfterSeconds: RESEND_COOLDOWN_SECONDS - elapsedSeconds,
    });
  }
};

const storeCode = async (input: IssueCodeInput, codeHash: string, now: number) => {
  const write = {
    codeHash,
    expiresAt: new Date(now + CODE_TTL_SECONDS * 1000),
    lastSentAt: new Date(now),
    pendingSignup: input.pendingSignup,
  };

  try {
    return await upsertCode(input.purpose, input.email, write);
  } catch (err) {
    // Two requests raced to create the same document; the second one updates it instead.
    if (!isDuplicateKeyError(err)) {
      throw err;
    }

    return upsertCode(input.purpose, input.email, write);
  }
};

export const issueCode = async (input: IssueCodeInput): Promise<IssuedCode> => {
  const now = input.now ?? Date.now();
  assertResendAllowed(await findCode(input.purpose, input.email), now);

  const code = generateNumericCode(AUTH_CODE_LENGTH);
  const stored = await storeCode(input, hashAuthCode(input.purpose, input.email, code), now);

  if (input.sendEmail !== false) {
    const { delivered } = await sendAuthCodeEmail({
      to: input.email,
      code,
      purpose: input.purpose,
      locale: input.locale,
    });

    if (!delivered) {
      // Nothing half-made stays behind: the person retries from a clean state.
      await deleteCodeById(stored!._id);
      throw ApiError.serviceUnavailable(AUTH_ERROR_CODES.EMAIL_SEND_FAILED);
    }
  }

  return { expiresInSeconds: CODE_TTL_SECONDS, resendInSeconds: RESEND_COOLDOWN_SECONDS };
};

const invalidCode = (attemptsLeft?: number) =>
  ApiError.withDetails(
    400,
    AUTH_ERROR_CODES.INVALID_CODE,
    attemptsLeft === undefined ? {} : { attemptsLeft }
  );

const tooManyAttempts = () =>
  ApiError.withDetails(400, AUTH_ERROR_CODES.TOO_MANY_ATTEMPTS, { attemptsLeft: 0 });

const isExpired = (record: IAuthCode, now: number) => record.expiresAt.getTime() <= now;

const registerWrongAttempt = async (record: IAuthCode): Promise<never> => {
  const updated = await incrementAttemptsBelow(record._id, MAX_CODE_ATTEMPTS);

  if (!updated || updated.attempts >= MAX_CODE_ATTEMPTS) {
    throw tooManyAttempts();
  }

  throw invalidCode(MAX_CODE_ATTEMPTS - updated.attempts);
};

interface CheckCodeInput {
  purpose: AuthCodePurpose;
  email: string;
  code: string;
  now?: number;
}

// Expired and unknown codes answer the same as a wrong code, so the reply never tells whether a
// code was ever sent to that address.
export const checkCode = async ({ purpose, email, code, now = Date.now() }: CheckCodeInput) => {
  const record = await findCode(purpose, email);

  if (!record || isExpired(record, now)) {
    throw invalidCode();
  }

  if (record.attempts >= MAX_CODE_ATTEMPTS) {
    throw tooManyAttempts();
  }

  if (!equalHashes(record.codeHash, hashAuthCode(purpose, email, code))) {
    return registerWrongAttempt(record);
  }

  return record;
};

// Only one caller can win: a second request with the same code finds nothing to take.
export const takeCode = async (record: IAuthCode) => {
  const taken = await consumeCode(record._id, record.codeHash);

  if (!taken) {
    throw invalidCode();
  }

  return taken;
};

export const markCodeVerified = (record: IAuthCode, now = Date.now()) =>
  markVerifiedOnce(record._id, record.codeHash, new Date(now));

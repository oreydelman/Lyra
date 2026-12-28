import {
  AUTH_ERROR_CODES,
  EmailCodeDto,
  isPasswordSameAsEmail,
  PasswordLoginDto,
  PasswordResetDto,
  SignupLinkDto,
  SignupStartDto,
} from '@lyra/shared';

import { hashPassword, verifyAgainstDummy, verifyPassword } from '../auth/password';
import { ApiError } from '../errors/ApiError';
import { IAuthCode } from '../models/AuthCode';
import { IUser } from '../models/User';
import { clearVerified, deleteCodeById } from '../repositories/authCodeRepository';
import {
  findByEmail,
  findByEmailWithPasswordHash,
  findById,
  setPasswordHash,
} from '../repositories/userRepository';
import { isDuplicateKeyError } from '../utils/mongoErrors';
import * as analyticsService from './analyticsService';
import { recordAuthEvent } from './authAuditService';
import { checkCode, issueCode, markCodeVerified, takeCode } from './authCodeService';
import { EmailLocale } from './authEmailService';
import { completeSignIn, registerNewUserAtomically } from './authService';
import {
  assertNotThrottled,
  clearAttempts,
  registerAttempt,
  ThrottleAction,
  ThrottleSubject,
} from './authThrottleService';

export interface RequestContext {
  ip: string;
  locale: EmailLocale;
}

export const RECENT_SIGN_IN_SECONDS = 10 * 60;

const subjectOf = (email: string, ctx: RequestContext): ThrottleSubject => ({ ip: ctx.ip, email });

const invalidCredentials = () => ApiError.unauthorized(AUTH_ERROR_CODES.INVALID_CREDENTIALS);

const signedIn = async (user: IUser) => ({
  status: 'signed_in' as const,
  ...(await completeSignIn(user)),
});

const hasGoogle = (user: IUser) => user.providers.some(provider => provider.provider === 'google');

// Wrong codes count against the email and the IP, on top of the five tries each code allows.
const checkCodeCounted = async (
  input: { purpose: IAuthCode['purpose']; email: string; code: string },
  ctx: RequestContext
) => {
  const subject = subjectOf(input.email, ctx);
  await assertNotThrottled('code', subject);

  try {
    return await checkCode(input);
  } catch (err) {
    await registerAttempt('code', subject);
    void recordAuthEvent({ type: 'code_failed', email: input.email, ip: ctx.ip });
    throw err;
  }
};

const countRequest = async (action: ThrottleAction, subject: ThrottleSubject) => {
  await assertNotThrottled(action, subject);
  await registerAttempt(action, subject);
};

// Signup: the answer is the same whether or not the email already has an account; only the code
// owner learns that, after entering the code.
export const startSignup = async (
  { email, name, password }: SignupStartDto,
  ctx: RequestContext
) => {
  await countRequest('signup', subjectOf(email, ctx));

  const passwordHash = await hashPassword(password);
  const issued = await issueCode({
    purpose: 'signup',
    email,
    locale: ctx.locale,
    pendingSignup: { name, passwordHash },
  });

  void recordAuthEvent({ type: 'signup_code_sent', email, ip: ctx.ip });

  return { status: 'code_sent' as const, ...issued };
};

const existingAccountAnswer = (user: IUser) => ({
  status: 'existing_account' as const,
  hasGoogle: hasGoogle(user),
  hasPassword: !!user.auth?.passwordSetAt,
});

const createPasswordUser = async (record: IAuthCode) => {
  const now = new Date();

  return registerNewUserAtomically({
    email: record.email,
    name: record.pendingSignup!.name,
    providers: [],
    auth: { passwordHash: record.pendingSignup!.passwordHash, passwordSetAt: now },
  });
};

const finishNewSignup = async (record: IAuthCode, ctx: RequestContext) => {
  const claimed = await markCodeVerified(record);

  if (!claimed) {
    throw ApiError.withDetails(400, AUTH_ERROR_CODES.INVALID_CODE, {});
  }

  let user: IUser;

  try {
    user = await createPasswordUser(claimed);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      const existing = await findByEmail(record.email);

      if (existing) {
        return existingAccountAnswer(existing);
      }
    }

    await clearVerified(record._id);
    throw err;
  }

  await deleteCodeById(record._id);
  await clearAttempts('code', subjectOf(record.email, ctx));
  void analyticsService
    .track(user._id.toString(), 'user_created')
    .catch(() => console.error('Failed to track user_created'));
  void recordAuthEvent({ type: 'signup_completed', userId: user._id.toString(), ip: ctx.ip });

  return signedIn(user);
};

export const verifySignup = async ({ email, code }: EmailCodeDto, ctx: RequestContext) => {
  const record = await checkCodeCounted({ purpose: 'signup', email, code }, ctx);
  const existing = await findByEmail(email);

  if (existing) {
    await markCodeVerified(record);

    return existingAccountAnswer(existing);
  }

  return finishNewSignup(record, ctx);
};

// Screen 08: the code owner already has an account and chooses whether to add this password to it.
export const linkSignupPassword = async (
  { email, code, attachPassword }: SignupLinkDto,
  ctx: RequestContext
) => {
  const record = await checkCodeCounted({ purpose: 'signup', email, code }, ctx);

  if (!record.verifiedAt) {
    throw ApiError.withDetails(400, AUTH_ERROR_CODES.INVALID_CODE, {});
  }

  const taken = await takeCode(record);

  if (!attachPassword) {
    return { status: 'declined' as const };
  }

  const user = await findByEmail(email);

  if (!user) {
    throw ApiError.withDetails(400, AUTH_ERROR_CODES.INVALID_CODE, {});
  }

  const updated = await setPasswordHash(user._id, taken.pendingSignup!.passwordHash, new Date());
  await clearAttempts('code', subjectOf(email, ctx));
  void recordAuthEvent({ type: 'signup_password_linked', userId: user._id.toString(), ip: ctx.ip });

  return signedIn(updated ?? user);
};

// Wrong password, unknown email and Google-only accounts give the same status, body and timing.
export const loginWithPassword = async (
  { email, password }: PasswordLoginDto,
  ctx: RequestContext
) => {
  const subject = subjectOf(email, ctx);
  await assertNotThrottled('login', subject);

  const user = await findByEmailWithPasswordHash(email);
  const passwordHash = user?.auth?.passwordHash;
  const isValid = passwordHash
    ? await verifyPassword(passwordHash, password)
    : await verifyAgainstDummy(password);

  if (!user || !isValid) {
    await registerAttempt('login', subject);
    void recordAuthEvent({
      type: 'password_login_failed',
      userId: user?._id.toString(),
      email,
      ip: ctx.ip,
    });
    throw invalidCredentials();
  }

  await clearAttempts('login', subject);
  void recordAuthEvent({
    type: 'password_login_succeeded',
    userId: user._id.toString(),
    ip: ctx.ip,
  });

  const reloaded = await findById(user._id);

  return signedIn(reloaded ?? user);
};

// Unknown emails get a decoy code that is stored but never sent, so every later step, wrong
// codes and attempt limits included, behaves the same for them.
const issueResetCode = async (email: string, ctx: RequestContext) => {
  const user = await findByEmail(email);

  await issueCode({ purpose: 'reset', email, locale: ctx.locale, sendEmail: !!user });

  if (user) {
    void recordAuthEvent({ type: 'reset_code_requested', userId: user._id.toString(), ip: ctx.ip });
  }
};

// The reply goes out before any lookup or email, so neither its content nor its timing depends on
// whether the account exists. `delivery` lets tests wait for the background work.
export const requestPasswordReset = async (email: string, ctx: RequestContext) => {
  await countRequest('forgot', subjectOf(email, ctx));

  const delivery = issueResetCode(email, ctx).catch(err => {
    const reason = err instanceof ApiError ? err.message : 'unexpected';
    console.error(
      JSON.stringify({ level: 'warn', message: 'Password reset code not sent', reason })
    );
  });

  return {
    response: {
      status: 'code_sent_if_exists' as const,
      expiresInSeconds: 600,
      resendInSeconds: 60,
    },
    delivery,
  };
};

export const resetPassword = async (
  { email, code, password }: PasswordResetDto,
  ctx: RequestContext
) => {
  const record = await checkCodeCounted({ purpose: 'reset', email, code }, ctx);
  const user = await findByEmail(email);

  if (!user) {
    // A decoy code: wrong codes already behaved the same, and a right one cannot exist.
    throw ApiError.withDetails(400, AUTH_ERROR_CODES.INVALID_CODE, {});
  }

  await takeCode(record);

  const updated = await setPasswordHash(user._id, await hashPassword(password), new Date());
  const subject = subjectOf(email, ctx);
  await Promise.all([clearAttempts('code', subject), clearAttempts('login', subject)]);
  void recordAuthEvent({ type: 'password_reset', userId: user._id.toString(), ip: ctx.ip });

  return signedIn(updated ?? user);
};

const isRecentSignIn = (tokenIssuedAt: number | undefined, now: number) =>
  typeof tokenIssuedAt === 'number' && now - tokenIssuedAt * 1000 <= RECENT_SIGN_IN_SECONDS * 1000;

const requireSignedInUser = async (userId: string) => {
  const user = await findById(userId);

  if (!user) {
    throw ApiError.unauthorized('Unauthorized');
  }

  return user;
};

export const requestSetPasswordCode = async (userId: string, ctx: RequestContext) => {
  const user = await requireSignedInUser(userId);

  return {
    status: 'code_sent' as const,
    ...(await issueCode({ purpose: 'set_password', email: user.email, locale: ctx.locale })),
  };
};

interface SetPasswordInput {
  userId: string;
  tokenIssuedAt?: number;
  password: string;
  code?: string;
}

// Settings: a session signed in within the last 10 minutes sets the password directly; an older
// one first proves the inbox with a code, so a borrowed or stolen session cannot add a password.
export const setPasswordForUser = async (
  input: SetPasswordInput,
  ctx: RequestContext,
  now = Date.now()
) => {
  const user = await requireSignedInUser(input.userId);

  if (isPasswordSameAsEmail(input.password, user.email)) {
    throw ApiError.withDetails(400, AUTH_ERROR_CODES.INVALID_INPUT, {
      fields: [{ field: 'password', rule: 'auth.validation.passwordIsEmail' }],
    });
  }

  if (!isRecentSignIn(input.tokenIssuedAt, now)) {
    if (!input.code) {
      throw ApiError.forbidden(AUTH_ERROR_CODES.RECENT_LOGIN_REQUIRED);
    }

    const record = await checkCodeCounted(
      { purpose: 'set_password', email: user.email, code: input.code },
      ctx
    );
    await takeCode(record);
  }

  const updated = await setPasswordHash(
    user._id,
    await hashPassword(input.password),
    new Date(now)
  );
  void recordAuthEvent({ type: 'password_set', userId: user._id.toString(), ip: ctx.ip });

  return { user: updated ?? user };
};

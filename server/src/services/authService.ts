import { AUTH_ERROR_CODES, normalizeEmail } from '@lyra/shared';
import mongoose, { HydratedDocument } from 'mongoose';

import { verifyGoogleIdToken } from '../auth/googleVerifier';
import { signSessionToken } from '../auth/jwt';
import { ApiError } from '../errors/ApiError';
import { IUser } from '../models/User';
import {
  acceptTerms,
  createUser,
  findByEmail,
  findById,
  findByProvider,
  saveUser,
  updateLastLogin,
} from '../repositories/userRepository';
import { isDuplicateKeyError } from '../utils/mongoErrors';
import { recordLoginEvent } from './adminService';
import * as analyticsService from './analyticsService';
import { recordAuthEvent } from './authAuditService';
import { syncAllAccountsForUser } from './balanceService';
import { createDefaultEntitiesForNewUser } from './userService';
import { createPersonalWorkspaceForNewUser } from './workspaceService';

interface AuthPayload {
  provider: string;
  providerId: string;
  email: string;
  name: string;
  picture?: string;
  emailVerified?: boolean;
}

export interface NewUserData {
  email: string;
  name: string;
  picture?: string;
  providers: IUser['providers'];
  auth?: IUser['auth'];
}

// One transaction creates the user, the personal workspace and the default entities, whatever the
// sign-in method, so a user never exists without them.
export const registerNewUserAtomically = async (
  data: NewUserData
): Promise<HydratedDocument<IUser>> => {
  const session = await mongoose.startSession();
  let userId = '';

  try {
    // withTransaction retries transient write conflicts, which concurrent sign-ins for one email cause;
    // the retry then meets the unique email index and fails as a duplicate, which callers handle.
    await session.withTransaction(async () => {
      const created = await createUser(data, session);
      userId = created._id.toString();

      const workspaceId = await createPersonalWorkspaceForNewUser(
        userId,
        created.preferences?.displayCurrency,
        session
      );
      await createDefaultEntitiesForNewUser(userId, workspaceId, session);
    });
  } finally {
    await session.endSession();
  }

  const reloaded = await findById(userId);

  if (!reloaded) {
    throw ApiError.internal('Newly created user not found after commit');
  }

  return reloaded;
};

const linkProviderByEmail = async (payload: AuthPayload) => {
  const user = await findByEmail(normalizeEmail(payload.email));

  if (!user) {
    return null;
  }

  // Only Google's word that the address is verified may join a Google account to an existing user.
  if (payload.emailVerified !== true) {
    void recordAuthEvent({ type: 'google_link_refused_unverified', userId: user._id.toString() });
    throw ApiError.conflict(AUTH_ERROR_CODES.GOOGLE_EMAIL_NOT_VERIFIED);
  }

  user.providers.push({ provider: payload.provider, providerId: payload.providerId });
  await saveUser(user);

  return user;
};

const registerProviderUser = (payload: AuthPayload) =>
  registerNewUserAtomically({
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
    providers: [{ provider: payload.provider, providerId: payload.providerId }],
  });

const findOrCreateProviderUser = async (payload: AuthPayload) => {
  const existing =
    (await findByProvider(payload.provider, payload.providerId)) ??
    (await linkProviderByEmail(payload));

  if (existing) {
    return { user: existing, isNewUser: false };
  }

  try {
    return { user: await registerProviderUser(payload), isNewUser: true };
  } catch (err) {
    // Another sign-in created this email a moment ago: link to it instead of failing.
    if (!isDuplicateKeyError(err)) {
      throw err;
    }

    const linked = await linkProviderByEmail(payload);

    if (!linked) {
      throw err;
    }

    return { user: linked, isNewUser: false };
  }
};

export const loginOrRegister = async (payload: AuthPayload): Promise<IUser> => {
  const { user, isNewUser } = await findOrCreateProviderUser(payload);

  if (isNewUser) {
    void analyticsService
      .track(user._id.toString(), 'user_created')
      .catch(err => console.error('Failed to track user_created:', err));
  }

  await recordLoginEvent({
    id: user._id.toString(),
    email: user.email,
    name: user.name,
  });

  return user;
};

export const updateLastUserLogin = async (userId: string) => {
  try {
    await updateLastLogin(userId);
  } catch (err) {
    console.error('Failed to update lastLoginAt:', err);
  }
};

const CURRENT_TERMS_VERSION = process.env.CURRENT_TERMS_VERSION || 'v1.0';

interface AcceptTermsParams {
  userId: string;
  locale: string;
  ip: string;
  userAgent: string;
}

const toConsentLocale = (locale: string) => (locale.toLowerCase().startsWith('he') ? 'he' : 'en');

export const acceptTermsService = async ({ userId, locale, ip, userAgent }: AcceptTermsParams) => {
  const result = await acceptTerms({
    userId,
    locale: toConsentLocale(locale),
    ip,
    userAgent,
    version: CURRENT_TERMS_VERSION,
  });

  void analyticsService
    .track(userId, 'accepted_terms')
    .catch(err => console.error('Failed to track accepted_terms:', err));

  return result;
};

export const loginAsDevUser = async () => {
  const email = process.env.DEV_AUTH_BYPASS_EMAIL;

  if (!email) {
    throw ApiError.badRequest('DEV_AUTH_BYPASS_EMAIL is not set');
  }

  const user = await findByEmail(email);

  if (!user) {
    throw ApiError.notFound(`Dev bypass user not found: ${email}`);
  }

  return buildSessionResponse(user);
};

const needsTermsAcceptance = (user: IUser) =>
  !user.consent?.termsAt || user.consent.version !== CURRENT_TERMS_VERSION;

export const buildSessionResponse = (user: IUser) => {
  syncAllAccountsForUser(user._id.toString()).catch(err =>
    console.error('Failed to sync account balances on login:', err)
  );

  return { token: signSessionToken(user), user, showTerms: needsTermsAcceptance(user) };
};

// What every successful sign-in does after the user is known, Google and password alike.
export const completeSignIn = async (user: IUser) => {
  await recordLoginEvent({ id: user._id.toString(), email: user.email, name: user.name });
  await updateLastUserLogin(user._id);

  return buildSessionResponse(user);
};

export const loginWithGoogle = async (googleToken: string) => {
  if (!googleToken) {
    throw ApiError.badRequest('Google token is required');
  }

  const payload = await verifyGoogleIdToken(googleToken);

  if (!payload) {
    throw ApiError.unauthorized('Invalid Google token');
  }

  const { email, name, picture, sub, email_verified: emailVerified } = payload;

  const user = await loginOrRegister({
    provider: 'google',
    providerId: sub!,
    email: email!,
    name: name || '',
    picture,
    emailVerified,
  });

  await updateLastUserLogin(user._id);

  return buildSessionResponse(user);
};

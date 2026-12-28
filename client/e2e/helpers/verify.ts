import { expect, type Page } from '@playwright/test';

import { db, objectId } from './stack';

type Doc = Record<string, unknown> & { _id: { toString(): string } };

const OWNED_COLLECTIONS = ['categories', 'payment_methods', 'accounts'] as const;

/** How many rows of each owned kind a user has, so two users made by different flows can be compared. */
export const ownedShape = async (userId: unknown) => {
  const database = await db();
  const shape: Record<string, number> = {};

  for (const name of OWNED_COLLECTIONS) {
    shape[name] = await database.collection(name).countDocuments({ userId });
  }

  return shape;
};

/** Fails if the text appears in any stored document, in any collection. */
export const expectNotStoredAnywhere = async (text: string) => {
  const database = await db();
  const collections = await database.listCollections().toArray();

  for (const { name } of collections) {
    const docs = await database.collection(name).find({}).toArray();
    const hit = docs.find(doc => JSON.stringify(doc).includes(text));
    expect(hit, `"${name}" holds the secret`).toBeUndefined();
  }
};

interface AccountExpectation {
  email: string;
  hasPassword: boolean;
  providers: string[];
  /** A user made by another flow whose owned rows must match this one's. */
  sameShapeAs?: string;
}

/**
 * Checks that one account is whole and consistent: one user, one owned personal workspace that is active,
 * default rows, a password hash only when expected, no leftover codes, and the browser's copy agrees.
 */
export const verifyAccount = async (page: Page | null, expected: AccountExpectation) => {
  const database = await db();
  const users = (await database
    .collection('users')
    .find({ email: expected.email })
    .toArray()) as Doc[];
  expect(users, 'exactly one user for the email').toHaveLength(1);
  const user = users[0] as Doc & {
    auth?: { passwordHash?: string; passwordSetAt?: Date };
    providers: { provider: string }[];
    activeWorkspaceId?: unknown;
  };

  expect(user.providers.map(p => p.provider).sort()).toEqual([...expected.providers].sort());

  if (expected.hasPassword) {
    expect(user.auth?.passwordHash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(user.auth?.passwordSetAt).toBeInstanceOf(Date);
  } else {
    expect(user.auth?.passwordHash).toBeUndefined();
    expect(user.auth?.passwordSetAt).toBeUndefined();
  }

  const memberships = await database
    .collection('workspace_members')
    .find({ userId: user._id })
    .toArray();
  const owned = memberships.filter(m => m.role === 'owner');
  expect(owned, 'exactly one owned workspace').toHaveLength(1);
  const workspace = await database.collection('workspaces').findOne({ _id: owned[0].workspaceId });
  expect(workspace).toMatchObject({ type: 'personal' });
  expect(user.activeWorkspaceId?.toString()).toBe(owned[0].workspaceId.toString());

  const shape = await ownedShape(user._id);
  expect(
    Object.values(shape).every(count => count > 0),
    JSON.stringify(shape)
  ).toBe(true);

  if (expected.sameShapeAs) {
    expect(shape).toEqual(await ownedShape(objectId(expected.sameShapeAs)));
  }

  expect(await database.collection('auth_codes').countDocuments({ email: expected.email })).toBe(0);
  expect(
    await database
      .collection('auth_audit_events')
      .countDocuments({ $or: [{ email: { $exists: true } }] })
  ).toBe(0);

  if (page) {
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('user') ?? 'null'));
    expect(stored).toMatchObject({
      _id: user._id.toString(),
      email: expected.email,
      hasPassword: expected.hasPassword,
    });
    expect(JSON.stringify(stored)).not.toMatch(/argon2|passwordHash|"auth"/);
  }

  return user;
};

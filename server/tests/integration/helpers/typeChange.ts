import { expect } from 'vitest';

import Account from '../../../src/models/Account';
import {
  createAccount,
  createCategory,
  createPaymentMethod,
  createWorld,
  World,
} from './factories';

export type Type = 'Income' | 'Expense' | 'Transfer';

export const CONVERSIONS: [Type, Type][] = [
  ['Expense', 'Income'],
  ['Expense', 'Transfer'],
  ['Income', 'Expense'],
  ['Income', 'Transfer'],
  ['Transfer', 'Expense'],
  ['Transfer', 'Income'],
];

export interface TypeWorld extends World {
  secondAccountId: string;
  savingsCategoryId: string;
}

export const createTypeWorld = async (): Promise<TypeWorld> => {
  const world = await createWorld();
  const scope = { userId: world.id, workspaceId: world.workspaceId };

  return {
    ...world,
    secondAccountId: await createAccount(scope),
    savingsCategoryId: await createCategory(scope, 'Savings'),
  };
};

// The same fields the client sends for each type.
export const fieldsFor = (world: TypeWorld, type: Type) => {
  if (type === 'Transfer') {
    return { type, fromAccountId: world.accountId, toAccountId: world.secondAccountId };
  }

  return {
    type,
    name: `${type} name`,
    accountId: world.accountId,
    categoryId: type === 'Income' ? world.incomeCategoryId : world.expenseCategoryId,
  };
};

const createForeignRefs = async () => {
  const stranger = await createWorld();
  const scope = { userId: stranger.id, workspaceId: stranger.workspaceId };

  return {
    accountId: stranger.accountId,
    categoryId: stranger.expenseCategoryId,
    paymentMethodId: await createPaymentMethod(scope),
  };
};

export const invalidChangesTo = async (
  world: TypeWorld,
  type: Type
): Promise<[string, Record<string, unknown>][]> => {
  const foreign = await createForeignRefs();
  const shared: [string, Record<string, unknown>][] = [
    ['a zero amount', { amount: 0 }],
    ['a foreign payment method', { paymentMethodId: foreign.paymentMethodId }],
    ['a malformed account id', { accountId: 'nope', fromAccountId: 'nope' }],
  ];

  if (type === 'Transfer') {
    return [
      ...shared,
      ['no source account', { fromAccountId: undefined }],
      ['no destination account', { toAccountId: undefined }],
      ['the same account twice', { toAccountId: world.accountId }],
      ['a category', { categoryId: world.expenseCategoryId }],
      ['a foreign source account', { fromAccountId: foreign.accountId }],
      ['a foreign destination account', { toAccountId: foreign.accountId }],
    ];
  }

  const wrongCategoryId = type === 'Income' ? world.expenseCategoryId : world.incomeCategoryId;

  return [
    ...shared,
    ['no name', { name: undefined }],
    ['a blank name', { name: '  ' }],
    ['no account', { accountId: undefined }],
    ['no category', { categoryId: undefined }],
    ['a category of the other type', { categoryId: wrongCategoryId }],
    ['a foreign category', { categoryId: foreign.categoryId }],
    ['a foreign account', { accountId: foreign.accountId }],
  ];
};

export const expectShapeOf = (
  record: object | null | undefined,
  world: TypeWorld,
  type: Type
) => {
  const stored = record as Record<string, unknown>;
  const id = (field: string) => (stored[field] ? String(stored[field]) : undefined);
  const expected = fieldsFor(world, type) as Record<string, string | undefined>;

  expect(stored.type).toBe(type);
  expect(id('category')).toBe(expected.categoryId);
  expect(id('account')).toBe(expected.accountId);
  expect(id('fromAccount')).toBe(expected.fromAccountId);
  expect(id('toAccount')).toBe(expected.toAccountId);
};

// What `count` transactions of this type do to [main account, second account].
export const balanceEffect = (type: Type, cents: number, count = 1): [number, number] => {
  const total = cents * count;

  if (type === 'Income') {
    return [total, 0];
  }

  return type === 'Expense' ? [-total, 0] : [-total, total];
};

export const balancesOf = async (world: TypeWorld) => {
  const accounts = await Promise.all(
    [world.accountId, world.secondAccountId].map(id => Account.findById(id).lean())
  );

  return accounts.map(account => account!.balance);
};

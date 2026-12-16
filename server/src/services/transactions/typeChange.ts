import { CreateTransactionSchema } from '@lyra/shared';

import { ApiError } from '../../errors/ApiError';
import { ITransaction } from '../../models/Transaction';

type TransactionType = ITransaction['type'];

export interface TypedFields {
  name?: string;
  categoryId?: string;
  accountId?: string;
  fromAccountId?: string;
  toAccountId?: string;
  paymentMethodId?: string;
}

interface Ref {
  _id: { toString: () => string };
}

export interface StoredTypedFields {
  name?: string;
  category?: Ref | null;
  account?: Ref | null;
  fromAccount?: Ref | null;
  toAccount?: Ref | null;
  paymentMethod?: Ref | null;
}

const UNUSED_FIELDS = {
  Income: ['fromAccount', 'toAccount'],
  Expense: ['fromAccount', 'toAccount'],
  Transfer: ['name', 'category', 'account'],
} as const;

export const unusedFieldsFor = (type: TransactionType) => UNUSED_FIELDS[type];

const idOf = (ref?: Ref | null) => ref?._id.toString();

// What the record will hold under its new type: the request wins, the stored value fills the
// gaps, and nothing belonging only to the old type is carried over.
export const mergeForType = (
  type: TransactionType,
  changes: TypedFields,
  stored: StoredTypedFields
): TypedFields => {
  const paymentMethodId = changes.paymentMethodId ?? idOf(stored.paymentMethod);

  if (type === 'Transfer') {
    return {
      categoryId: changes.categoryId,
      fromAccountId: changes.fromAccountId ?? idOf(stored.fromAccount),
      toAccountId: changes.toAccountId ?? idOf(stored.toAccount),
      paymentMethodId,
    };
  }

  return {
    name: changes.name ?? stored.name,
    categoryId: changes.categoryId ?? idOf(stored.category),
    accountId: changes.accountId ?? idOf(stored.account),
    paymentMethodId,
  };
};

export const assertCompleteForType = (
  type: TransactionType,
  fields: TypedFields,
  amount: number,
  date?: string
) => {
  const result = CreateTransactionSchema.safeParse({ ...fields, type, amount, date });

  if (!result.success) {
    const [issue] = result.error.issues;

    throw ApiError.badRequest(`${issue.path.join('.')}: ${issue.message}`);
  }
};

// Recorded bills hold amounts the user typed in, which a new type could not keep.
export const assertBillKeepsItsType = (kind: string | undefined, isTypeChanging: boolean) => {
  if (kind === 'bill' && isTypeChanging) {
    throw ApiError.badRequest('The type of a recurring bill cannot be changed');
  }
};

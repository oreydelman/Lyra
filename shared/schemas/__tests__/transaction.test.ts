import { describe, expect, it } from 'vitest';

import { CreateTransactionSchema, TransactionFormSchema } from '../transaction';

const accountId = '507f1f77bcf86cd799439011';
const otherId = '507f1f77bcf86cd799439012';

const validExpense = {
  type: 'Expense',
  name: 'Groceries',
  amount: 50,
  date: '2024-01-15',
  accountId,
  categoryId: otherId,
};

const validTransfer = {
  type: 'Transfer',
  amount: 200,
  date: '2024-01-15',
  fromAccountId: accountId,
  toAccountId: otherId,
};

const isValid = (payload: object) => CreateTransactionSchema.safeParse(payload).success;

describe('CreateTransactionSchema — Expense', () => {
  it('accepts a valid Expense with name, accountId, categoryId and date', () => {
    expect(isValid(validExpense)).toBe(true);
  });

  it('rejects Expense missing name', () => {
    expect(isValid({ ...validExpense, name: undefined })).toBe(false);
  });

  it('rejects Expense missing accountId', () => {
    expect(isValid({ ...validExpense, accountId: undefined })).toBe(false);
  });

  it('rejects Expense missing categoryId', () => {
    expect(isValid({ ...validExpense, categoryId: undefined })).toBe(false);
  });

  it('rejects Expense missing date', () => {
    expect(isValid({ ...validExpense, date: undefined })).toBe(false);
  });

  it('rejects amount = 0', () => {
    expect(isValid({ ...validExpense, amount: 0 })).toBe(false);
  });
});

describe('CreateTransactionSchema — Transfer', () => {
  it('accepts a valid Transfer with fromAccountId and toAccountId', () => {
    expect(isValid(validTransfer)).toBe(true);
  });

  it('rejects Transfer with the same fromAccountId and toAccountId', () => {
    expect(isValid({ ...validTransfer, toAccountId: accountId })).toBe(false);
  });

  it('rejects Transfer with a categoryId', () => {
    expect(isValid({ ...validTransfer, categoryId: accountId })).toBe(false);
  });
});

const validRecurringForm = {
  type: 'Expense',
  name: 'Rent',
  amount: 100,
  recurrence: 'Monthly',
  date: '2024-01-01',
  account: accountId,
  category: otherId,
};

const isValidForm = (payload: object) => TransactionFormSchema.safeParse(payload).success;

describe('TransactionFormSchema — Recurring', () => {
  it('accepts a valid recurring Expense with a date', () => {
    expect(isValidForm(validRecurringForm)).toBe(true);
  });

  it('rejects recurring Expense missing a date', () => {
    expect(isValidForm({ ...validRecurringForm, date: undefined })).toBe(false);
  });

  it('rejects endDate before the first date', () => {
    expect(isValidForm({ ...validRecurringForm, date: '2024-06-01', endDate: '2024-01-01' })).toBe(
      false
    );
  });
});

describe('TransactionFormSchema — Installments', () => {
  const installments = { ...validRecurringForm, recurrence: 'Installments', installmentCount: 3 };

  it.each([2, 3, 120])('accepts %s payments', installmentCount => {
    expect(isValidForm({ ...installments, installmentCount })).toBe(true);
  });

  it.each([null, undefined, 0, 1, 121, 2.5])('rejects %s payments', installmentCount => {
    expect(isValidForm({ ...installments, installmentCount })).toBe(false);
  });

  it('ignores a leftover end date and a leftover count when they are not in use', () => {
    expect(isValidForm({ ...installments, endDate: '2020-01-01' })).toBe(true);
    expect(isValidForm({ ...validRecurringForm, installmentCount: 1 })).toBe(true);
  });
});

import type { AttachmentDto, RecurringFrequency, TransactionType } from '@lyra/shared';

import { AccountDto } from '@/types/Account';
import { CategoryDto } from '@/types/Category';
import { PaymentMethodDto } from '@/types/PaymentMethod';

export type TransactionSource = 'manual' | 'csv' | 'google_pay' | 'apple_pay';

export type TransactionTypeFilter = 'All' | 'Income' | 'Expense';

export interface TransactionTotalsDto {
  income: number;
  expenses: number;
  net: number;
}

export interface TransactionPageFormValues {
  searchValue: string;
  categoryQuery: string;
  category: string;
  paymentMethod: string;
}

// Payment 2 of 3 is { number: 2, count: 3 }.
export interface InstallmentDto {
  number: number;
  count: number;
}

export interface TransactionDto {
  _id: string;
  name: string;
  note?: string;
  type: TransactionType;
  amount: number;
  date?: string;
  frequency?: RecurringFrequency;
  templateId?: string;
  occurrenceMonth?: string;
  isVirtual?: boolean;
  installment?: InstallmentDto;
  isPendingDelete?: boolean;
  isAwaitingApproval?: boolean;
  isBalancingEntry?: boolean;
  belongToPreviousMonth?: boolean;
  attachments?: AttachmentDto[];
  category: CategoryDto;
  paymentMethod?: PaymentMethodDto;
  account?: AccountDto;
  fromAccount?: AccountDto;
  toAccount?: AccountDto;
  source: TransactionSource;
  reviewedAt?: string | null;
  sourceMerchant?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewTransactionDto {
  _id: string;
  name: string;
  amount: number;
  date?: string;
  source: TransactionSource;
  sourceMerchant?: string | null;
  reviewedAt?: string | null;
  category?: CategoryDto;
  account?: AccountDto;
  paymentMethod?: PaymentMethodDto;
}

export interface TransactionSummaryDto {
  monthlyIncome: number;
  monthlyExpenses: number;
}

export interface ExpandedTransactionDto extends TransactionDto {
  originalId?: string;
}

export interface RecurringTemplateCreationResult {
  template: { _id: string };
}

export interface TransactionMutationResult {
  transaction: TransactionDto;
  accounts: AccountDto[];
}

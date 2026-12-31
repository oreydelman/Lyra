import type { DefaultCategoryKey, DefaultPaymentMethodKey, PaymentMethodType } from '@lyra/shared';

import { TransactionDto } from '@/types/Transaction';

export interface UnspentCategoryDto {
  categoryId: string;
  name: string;
  key?: DefaultCategoryKey;
  amount: number;
}

export interface UnspentBudgetDto {
  amount: number;
  categories: UnspentCategoryDto[];
}

export interface TimelineCardDto {
  id: string;
  name?: string;
  type: PaymentMethodType;
  key?: DefaultPaymentMethodKey;
  lastFourDigits: string | null;
}

export interface TimelineBillPartDto {
  amount: number;
  count: number;
}

interface TimelineRowDto {
  id: string;
  date: string;
  amount: number;
  balance: number;
}

export interface TimelineTransactionDto extends TimelineRowDto {
  kind: 'transaction';
  transaction: TransactionDto;
  isOverdue: boolean;
}

export interface TimelineCardBillDto extends TimelineRowDto {
  kind: 'cardBill';
  budgetMonth: string;
  card: TimelineCardDto;
  purchases: TimelineBillPartDto;
  recurring: TimelineBillPartDto;
  unspentBudget: UnspentBudgetDto;
}

export interface TimelineUnspentBudgetDto extends TimelineRowDto {
  kind: 'unspentBudget';
  budgetMonth: string;
  unspentBudget: UnspentBudgetDto;
}

export type CashTimelineEntryDto =
  | TimelineTransactionDto
  | TimelineCardBillDto
  | TimelineUnspentBudgetDto;

export interface CashTimelineDto {
  today: string;
  currentBalance: number;
  entries: CashTimelineEntryDto[];
}

import { DefaultCategoryKey, DefaultPaymentMethodKey, PaymentMethodType } from '@lyra/shared';

import { ITransactionPopulated } from './Transaction';

export interface UnspentCategory {
  categoryId: string;
  name: string;
  key?: DefaultCategoryKey;
  amount: number;
}

// What is left in the budgets of a month, which the timeline expects to be spent as well.
export interface UnspentBudget {
  amount: number;
  categories: UnspentCategory[];
}

export interface TimelineCard {
  id: string;
  name?: string;
  type: PaymentMethodType;
  key?: DefaultPaymentMethodKey;
  lastFourDigits: string | null;
}

export interface TimelineBillPart {
  amount: number;
  count: number;
}

interface TimelineRow {
  id: string;
  date: string;
  // Signed the way it moves this account.
  amount: number;
  // What the account holds right after it.
  balance: number;
}

export interface TimelineTransaction extends TimelineRow {
  kind: 'transaction';
  transaction: ITransactionPopulated;
  // An unapproved bill whose day has passed. It is listed today, because it is still expected.
  isOverdue: boolean;
}

export interface TimelineCardBill extends TimelineRow {
  kind: 'cardBill';
  budgetMonth: string;
  card: TimelineCard;
  purchases: TimelineBillPart;
  recurring: TimelineBillPart;
  unspentBudget: UnspentBudget;
}

// Only for people without a credit card; otherwise the unspent part sits in the card's bill.
export interface TimelineUnspentBudget extends TimelineRow {
  kind: 'unspentBudget';
  budgetMonth: string;
  unspentBudget: UnspentBudget;
}

export type CashTimelineEntry = TimelineTransaction | TimelineCardBill | TimelineUnspentBudget;

export interface CashTimeline {
  today: string;
  currentBalance: number;
  entries: CashTimelineEntry[];
}

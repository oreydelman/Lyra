import { BudgetAfterExpense } from '@/utils/entities/budgetAfterExpense';

export type ToastTone = 'success' | 'info' | 'warning' | 'limit' | 'error';

// What the message is about. Without an icon the ring holds a check or an exclamation mark.
export interface ToastSubject {
  icon?: string;
  color?: string;
  detail?: string;
}

export interface MessageContent extends ToastSubject {
  tone: ToastTone;
  message: string;
}

export interface BudgetContent {
  budget: BudgetAfterExpense;
}

export type ToastContent = MessageContent | BudgetContent;

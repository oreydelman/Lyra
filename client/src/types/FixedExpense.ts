import type {
  BillType,
  FixedExpenseKind,
  RecurringFrequency,
  SubscriptionProviderId,
} from '@lyra/shared';

import { CategoryDto } from '@/types/Category';
import { InstallmentDto } from '@/types/Transaction';

export interface FixedExpenseDto {
  _id: string;
  name: string;
  // Null until the user marks it as a subscription, a bill or a regular expense.
  kind: FixedExpenseKind | null;
  frequency: RecurringFrequency;
  amount: number;
  nextDate: string;
  endDate: string | null;
  monthlyAmount: number;
  yearlyAmount: number;
  providerId: SubscriptionProviderId | null;
  cancelUrl: string | null;
  billType: BillType | null;
  // The next payment, when the expense is paid in installments.
  installment: InstallmentDto | null;
  category: CategoryDto | null;
}

export interface FixedExpenseListDto {
  items: FixedExpenseDto[];
  totals: { monthly: number; yearly: number };
}

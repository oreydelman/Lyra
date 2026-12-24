import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { IRecurringTemplate } from '../../models/RecurringTemplate';
import { ITransaction } from '../../models/Transaction';
import { Installment } from '../../types/Installment';

dayjs.extend(utc);

type InstallmentTemplate = Pick<
  IRecurringTemplate,
  'startDate' | 'installmentCount' | 'firstInstallmentNumber'
>;

// Counted from the calendar rather than from the rows, so deleting a payment leaves a gap instead
// of renumbering the ones after it.
export const getInstallment = (
  template: InstallmentTemplate,
  occurrenceMonth: string
): Installment | undefined => {
  if (!template.installmentCount) {
    return undefined;
  }

  const startMonth = dayjs.utc(template.startDate).startOf('month');
  const monthsSinceStart = dayjs.utc(`${occurrenceMonth}-01`).diff(startMonth, 'month');

  return {
    number: (template.firstInstallmentNumber ?? 1) + monthsSinceStart,
    count: template.installmentCount,
  };
};

// Older rows have no occurrence month and stand for the month of their date.
export const getOccurrenceMonth = (row: Pick<ITransaction, 'occurrenceMonth' | 'date'>) =>
  row.occurrenceMonth ?? dayjs.utc(row.date).format('YYYY-MM');

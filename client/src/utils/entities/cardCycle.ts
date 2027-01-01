import { Dayjs } from 'dayjs';

// A card billed on the 31st closes on the last day of a month that has no 31st.
export const isBeforeBillingDay = (date: Dayjs, billingDay: number): boolean =>
  date.date() < Math.min(billingDay, date.daysInMonth());

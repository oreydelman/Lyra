import { daysBetween, distinctSorted, monthsBetween } from './days';
import { groupByPlace, Place } from './places';
import type { RepeatingCharge, WrapEntry } from './types';

const MIN_CHARGES = 3;
const MIN_GAP_DAYS = 25;
const MAX_GAP_DAYS = 35;
const MAX_AMOUNT_DRIFT = 0.15;

/** Charges that come back every month, largest first. */
export const findRepeatingCharges = (entries: WrapEntry[]): RepeatingCharge[] => {
  const candidates = entries.filter((entry) => !entry.isInstallment);
  const savedBills = groupByPlace(candidates.filter((entry) => entry.isRecurring)).filter(
    (place) => place.entries.length >= MIN_CHARGES
  );
  const savedKeys = new Set(savedBills.map((place) => place.key));
  const found = groupByPlace(candidates.filter((entry) => !entry.isRecurring)).filter(
    (place) => !savedKeys.has(place.key) && isMonthlyCharge(place)
  );

  return [...savedBills, ...found]
    .map((place) => ({ name: place.name, monthlyAmount: toMonthlyAmount(place) }))
    .sort((a, b) => b.monthlyAmount - a.monthlyAmount);
};

const isMonthlyCharge = ({ entries }: Place): boolean => {
  if (entries.length < MIN_CHARGES) {
    return false;
  }

  const days = entries.map((entry) => entry.day).sort();
  const comesMonthly = days.slice(1).every((day, i) => {
    const gap = daysBetween(days[i], day);

    return gap >= MIN_GAP_DAYS && gap <= MAX_GAP_DAYS;
  });

  return comesMonthly && hasSteadyAmount(entries.map((entry) => entry.amount));
};

const hasSteadyAmount = (amounts: number[]): boolean => {
  const typical = [...amounts].sort((a, b) => a - b)[Math.floor(amounts.length / 2)];

  return amounts.every((amount) => Math.abs(amount - typical) <= typical * MAX_AMOUNT_DRIFT);
};

// Spread over the months it covers, so a bill paid every second month is not counted twice.
const toMonthlyAmount = ({ entries, total }: Place): number => {
  const days = distinctSorted(entries.map((entry) => entry.day));

  return total / (monthsBetween(days[0], days[days.length - 1]) + 1);
};

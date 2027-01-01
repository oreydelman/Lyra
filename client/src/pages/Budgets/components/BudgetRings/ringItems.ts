import {
  BudgetListItem,
  isUmbrellaItem,
  UmbrellaBudgetItem,
  UmbrellaSubItem,
} from '@/utils/entities/budget';

export interface RingItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  spent: number;
  limit: number | null;
  umbrella: UmbrellaBudgetItem | null;
  // The umbrella's own part: it can be looked at, never given a budget.
  isGeneral: boolean;
}

// An umbrella's own part has the umbrella's id, and here both can be on the screen.
const GENERAL_SUFFIX = '-general';

export const toRingItem = (item: BudgetListItem): RingItem => ({
  id: item.id,
  name: item.name,
  icon: item.icon,
  color: item.color,
  spent: item.spent,
  limit: item.limit,
  umbrella: isUmbrellaItem(item) ? item : null,
  isGeneral: false,
});

export const toSubRingItem = (sub: UmbrellaSubItem): RingItem => ({
  ...sub,
  id: sub.isGeneral ? `${sub.id}${GENERAL_SUFFIX}` : sub.id,
  umbrella: null,
});

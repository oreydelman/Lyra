import { useState } from 'react';

export type MoneyView = 'calendar' | 'timeline';

const STORAGE_KEY = 'lyra_overview_money_view';

export const readMoneyView = (): MoneyView =>
  localStorage.getItem(STORAGE_KEY) === 'timeline' ? 'timeline' : 'calendar';

export const useMoneyView = () => {
  const [view, setView] = useState(readMoneyView);

  const selectView = (next: MoneyView) => {
    localStorage.setItem(STORAGE_KEY, next);
    setView(next);
  };

  return { view, selectView };
};

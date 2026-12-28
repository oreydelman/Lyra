import dayjs, { Dayjs } from 'dayjs';
import { createContext, ReactNode, useContext, useState } from 'react';

import { useAccounts } from '@/hooks/entities/useAccounts';
import { AccountDto } from '@/types/Account';

interface OverviewFiltersContextValue {
  date: Dayjs;
  setDate: (date: Dayjs) => void;
  year: number;
  month: number;
  account: AccountDto | undefined;
  setAccount: (account: AccountDto) => void;
}

const OverviewFiltersContext = createContext<OverviewFiltersContextValue | undefined>(undefined);

export const OverviewFiltersProvider = ({ children }: { children: ReactNode }) => {
  const { accounts } = useAccounts();
  const [date, setDate] = useState(dayjs());
  const [accountId, setAccountId] = useState<string | undefined>();

  // The list starts with the primary account. It also takes over when the chosen one is gone, for
  // example after switching to another household.
  const account = accounts.find(a => a._id === accountId) ?? accounts[0];

  const setAccount = (next: AccountDto) => setAccountId(next._id);

  const value: OverviewFiltersContextValue = {
    date,
    setDate,
    year: date.year(),
    month: date.month(),
    account,
    setAccount,
  };

  return (
    <OverviewFiltersContext.Provider value={value}>{children}</OverviewFiltersContext.Provider>
  );
};

export const useOverviewFilters = () => {
  const ctx = useContext(OverviewFiltersContext);

  if (!ctx) {
    throw new Error('useOverviewFilters must be used within OverviewFiltersProvider');
  }

  return ctx;
};

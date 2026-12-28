import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { useAuth } from '@/providers/AuthProvider';
import { AccountDto } from '@/types/Account';
import { sortPrimaryFirst } from '@/utils/entities/account';

export const ACCOUNTS_REQUEST = { url: API_ROUTES.ACCOUNTS, queryKey: queryKeys.accounts() };

export const useAccounts = () => {
  const { user } = useAuth();

  const query = useFetch<AccountDto[]>({
    ...ACCOUNTS_REQUEST,
    enabled: !!user,
  });

  const accounts = sortPrimaryFirst(query.data ?? []);

  const primaryAccount = accounts.find(({ isPrimary }) => isPrimary);

  return {
    ...query,
    accounts,
    primaryAccount,
  };
};

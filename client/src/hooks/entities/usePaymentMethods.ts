import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { useAuth } from '@/providers/AuthProvider';
import { PaymentMethodDto } from '@/types/PaymentMethod';

export const PAYMENT_METHODS_REQUEST = {
  url: API_ROUTES.PAYMENT_METHODS,
  queryKey: queryKeys.paymentMethods(),
};

export const usePaymentMethods = () => {
  const { user } = useAuth();

  const query = useFetch<PaymentMethodDto[]>({
    ...PAYMENT_METHODS_REQUEST,
    enabled: !!user,
  });

  const paymentMethods = query.data
    ? [...query.data].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
    : [];

  const primaryPaymentMethod = paymentMethods.find(({ isPrimary }) => isPrimary);

  return {
    ...query,
    paymentMethods: query.data ?? [],
    primaryPaymentMethod,
  };
};

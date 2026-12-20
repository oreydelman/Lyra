import { useAuth } from '@/providers/AuthProvider';
import { formatCurrency } from '@/utils/currency';

// For amounts inside a translated sentence, where CurrencyText can't be used.
export const useMoney = () => {
  const { user } = useAuth();

  return (value: number) => formatCurrency(value, user?.displayCurrency ?? 'ILS', 'he-IL');
};

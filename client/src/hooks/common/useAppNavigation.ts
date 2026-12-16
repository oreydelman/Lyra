import { useTranslation } from 'react-i18next';

import { buildNavigation } from '@/components/shared/layout/navigation';
import { useReviewCount } from '@/hooks/entities/useTransactionReview';
import { useAuth } from '@/providers/AuthProvider';
import { isAdmin } from '@/utils/env';

export const useAppNavigation = () => {
  const { t } = useTranslation('sidebar');
  const { user } = useAuth();
  const { data: reviewCountData } = useReviewCount(!!user);

  return buildNavigation({
    t,
    isAdminUser: isAdmin(user),
    reviewCount: reviewCountData?.count ?? 0,
  });
};

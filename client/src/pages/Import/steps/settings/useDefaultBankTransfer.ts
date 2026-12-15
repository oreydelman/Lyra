import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import api from '@/api/axios';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { PaymentMethodDto } from '@/types/PaymentMethod';

interface UseDefaultBankTransferProps {
  isNeeded: boolean;
  selectPaymentMethod: (paymentMethodId: string) => void;
}

export const useDefaultBankTransfer = ({
  isNeeded,
  selectPaymentMethod,
}: UseDefaultBankTransferProps) => {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isAutoCreated, setIsAutoCreated] = useState(false);
  const isAutoCreateAttempted = useRef(false);

  const createBankTransfer = async () => {
    setIsCreating(true);
    setHasError(false);

    try {
      const { data: res } = await api.post<{ success: boolean; data: PaymentMethodDto }>(
        API_ROUTES.PAYMENT_METHODS_DEFAULT_BANK_TRANSFER
      );

      await queryClient.invalidateQueries({ queryKey: queryKeys.paymentMethods() });
      selectPaymentMethod(res.data._id);

      return true;
    } catch {
      setHasError(true);

      return false;
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    if (!isNeeded || isAutoCreateAttempted.current) {
      return;
    }

    isAutoCreateAttempted.current = true;
    void createBankTransfer().then(setIsAutoCreated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNeeded]);

  return { createBankTransfer, isCreating, hasError, isAutoCreated };
};

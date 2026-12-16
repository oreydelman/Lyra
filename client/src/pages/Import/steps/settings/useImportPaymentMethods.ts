import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { buildPaymentMethodGroups } from '@/components/features/paymentMethods/buildPaymentMethodGroups';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';

export const useImportPaymentMethods = () => {
  const { t } = useTranslation('transactions');
  const { preview } = useImportWizard();
  const { paymentMethods, primaryPaymentMethod, isSuccess } = usePaymentMethods();
  const isBankStatement = preview?.format === 'bank-statement';

  const bankTransferMethods = useMemo(
    () => paymentMethods.filter(method => method.type === 'Bank Transfer'),
    [paymentMethods]
  );
  const defaultMethod = isBankStatement ? bankTransferMethods[0] : primaryPaymentMethod;

  return {
    isLoaded: isSuccess,
    isBankStatement,
    isMissingBankTransfer: isBankStatement && bankTransferMethods.length === 0,
    defaultMethodId: defaultMethod?._id ?? '',
    groups: buildPaymentMethodGroups(isBankStatement ? bankTransferMethods : paymentMethods, t),
  };
};

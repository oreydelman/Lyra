import { isValidInstallmentCount, TransactionFormValues } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useId } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import InstallmentCountField from '@/pages/Transactions/components/TransactionForm/InstallmentCountField';
import InstallmentSummary from '@/pages/Transactions/components/TransactionForm/InstallmentSummary';
import { getInstallmentSummaryStyle } from '@/pages/Transactions/components/TransactionForm/styles';

const InstallmentDetails = () => {
  const { t } = useTranslation('transactions');
  const { t: tCommon } = useTranslation('common');
  const { control } = useFormContext<TransactionFormValues>();
  const count = useWatch({ control, name: 'installmentCount' });
  const labelId = useId();
  const messageId = useId();

  return (
    <Column
      flexDirection={{ xs: 'column', md: 'row' }}
      alignItems={{ xs: 'stretch', md: 'center' }}
      gap={{ xs: 1.25, md: 2 }}
    >
      <Row alignItems="center" justifyContent="space-between" spacing={1.5}>
        <Typography id={labelId} fontSize="0.9375rem" noWrap>
          {t('installments.howMany')}
        </Typography>
        <InstallmentCountField labelId={labelId} messageId={messageId} />
      </Row>
      <Column id={messageId} aria-live="polite" spacing={0.25} sx={getInstallmentSummaryStyle()}>
        {isValidInstallmentCount(count) ? (
          <InstallmentSummary count={count} />
        ) : (
          <Typography variant="body2" color="error">
            {tCommon('validation.installmentCountRange')}
          </Typography>
        )}
      </Column>
    </Column>
  );
};

export default InstallmentDetails;

import { fromCents, getLastInstallmentDay, toCents, TransactionFormValues } from '@lyra/shared';
import { Typography } from '@mui/material';
import dayjs from 'dayjs';
import { useFormContext, useWatch } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';

interface InstallmentSummaryProps {
  count: number;
}

const InstallmentSummary = ({ count }: InstallmentSummaryProps) => {
  const { t } = useTranslation('transactions');
  const { control } = useFormContext<TransactionFormValues>();
  const [amount, date] = useWatch({ control, name: ['amount', 'date'] });

  if (!date) {
    return null;
  }

  const lastDay = <bdi dir="ltr">{dayjs(getLastInstallmentDay(date, count)).format('DD/MM/YYYY')}</bdi>;

  if (!amount) {
    return (
      <Typography variant="body2" color="text.secondary">
        <Trans
          t={t}
          i18nKey="installments.summaryWithoutAmount"
          values={{ total: count }}
          components={{ date: lastDay }}
        />
      </Typography>
    );
  }

  return (
    <>
      <Typography fontSize="1.0625rem" fontWeight={700} component="div">
        <Trans
          t={t}
          i18nKey="installments.total"
          components={{
            amount: (
              <CurrencyText
                component="span"
                value={fromCents(toCents(amount) * count)}
                sx={{ font: 'inherit' }}
              />
            ),
          }}
        />
      </Typography>
      <Typography variant="body2" color="text.secondary" component="div">
        <Trans
          t={t}
          i18nKey="installments.summary"
          values={{ total: count }}
          components={{
            amount: <CurrencyText component="span" value={amount} sx={{ font: 'inherit' }} />,
            date: lastDay,
          }}
        />
      </Typography>
    </>
  );
};

export default InstallmentSummary;

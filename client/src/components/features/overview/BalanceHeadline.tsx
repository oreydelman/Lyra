import { Typography } from '@mui/material';
import { InfoTooltip } from '@oreydelman/myui/ui';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { BALANCE_STAT } from '@/components/features/overview/styles';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import StatLayout from '@/components/shared/ui/StatLayout';

export interface BalanceHeadlineProps {
  balance: number;
  label: string;
  asOfDate?: Date | string;
  tooltip?: string | ReactNode;
  valueColor?: string;
  action?: ReactNode;
}

const BalanceHeadline = ({
  balance,
  label,
  asOfDate,
  tooltip,
  valueColor,
  action,
}: BalanceHeadlineProps) => {
  const { i18n, t } = useTranslation('overview');

  const formattedDate = asOfDate
    ? new Date(asOfDate).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' })
    : null;

  const tooltipMaxWidth = typeof tooltip === 'string' || tooltip == null ? undefined : 280;

  return (
    <StatLayout
      {...BALANCE_STAT}
      value={<CurrencyText value={balance} variant="inherit" isAnimated color={valueColor} />}
      label={
        <>
          {label}
          {formattedDate && (
            <Typography component="span" variant="body2" color="text.disabled">
              {' '}
              ({t('general.asOf')} {formattedDate})
            </Typography>
          )}
        </>
      }
      labelAction={
        <>
          {tooltip && <InfoTooltip content={tooltip} maxWidth={tooltipMaxWidth} />}
          {action}
        </>
      }
    />
  );
};

export default BalanceHeadline;

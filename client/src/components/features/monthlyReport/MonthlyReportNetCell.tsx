import { Chip, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { MonthlyReportSummary } from '@/hooks/monthlyReport/useMonthlyReportPopup';
import { getNetAmount, getNetStatus, NetStatus } from '@/utils/entities/monthlyReport';

import { getAmountWrapStyle, getNetCellStyle, getStatusChipStyle } from './styles';

interface MonthlyReportNetCellProps {
  summary: MonthlyReportSummary;
}

const AMOUNT_COLOR: Record<NetStatus, string> = {
  deficit: 'error.main',
  saved: 'success.main',
  balanced: 'text.primary',
  empty: 'text.primary',
};

const CHIP_TONE = {
  deficit: 'error',
  saved: 'success',
  balanced: 'neutral',
} as const;

const MonthlyReportNetCell = ({ summary }: MonthlyReportNetCellProps) => {
  const { t } = useTranslation('common');
  const status = getNetStatus(summary);

  return (
    <Column spacing={0.5} sx={getNetCellStyle()}>
      <Row alignItems="center" columnGap={1} rowGap={0.5} flexWrap="wrap">
        <Typography variant="body2" color="text.secondary">
          {t('monthlyReport.netForMonth')}
        </Typography>
        {status !== 'empty' && (
          <Chip
            size="small"
            label={t(`monthlyReport.status.${status}`, { rate: summary.savingsRate })}
            sx={getStatusChipStyle(CHIP_TONE[status])}
          />
        )}
      </Row>
      <CurrencyText
        value={getNetAmount(summary)}
        hasSign
        alignSelf="flex-start"
        color={AMOUNT_COLOR[status]}
        fontWeight={700}
        sx={{ ...getAmountWrapStyle(), fontSize: { xs: '2rem', md: '2.25rem' } }}
      />
      <Typography variant="body2" color="text.secondary">
        {t(`monthlyReport.hint.${status}`)}
      </Typography>
    </Column>
  );
};

export default MonthlyReportNetCell;

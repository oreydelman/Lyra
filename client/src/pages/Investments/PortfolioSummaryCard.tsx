import { Typography } from '@mui/material';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import PortfolioSummaryLayout from '@/pages/Investments/PortfolioSummaryLayout';
import ProfitPill from '@/pages/Investments/ProfitPill';
import {
  PRICES_DATE_STYLE,
  SUMMARY_STAT_STYLE,
  SUMMARY_VALUE_STYLE,
} from '@/pages/Investments/styles';
import ValueBreakdownBar from '@/pages/Investments/ValueBreakdownBar';
import type { InvestmentTotalsDto } from '@/types/Investment';
import { ILS_DISPLAY, roundForDisplay } from '@/utils/investmentFormat';

interface PortfolioSummaryCardProps {
  totals: InvestmentTotalsDto;
  pricesAsOf: string | null;
  isStale: boolean;
}

const PortfolioSummaryCard = ({ totals, pricesAsOf, isStale }: PortfolioSummaryCardProps) => {
  const { t } = useTranslation('investments');
  const { invested, value, pl, plPct } = totals;

  return (
    <PortfolioSummaryLayout
      isLoss={pl !== null && pl < 0}
      pricesDate={
        pricesAsOf && (
          <Typography color="text.secondary" sx={PRICES_DATE_STYLE}>
            {t('header.subtitle', { date: dayjs(pricesAsOf).format('DD/MM/YYYY') })}
          </Typography>
        )
      }
      staleHint={
        isStale && (
          <Typography color="warning.main" sx={PRICES_DATE_STYLE}>
            {t('header.staleHint')}
          </Typography>
        )
      }
      value={
        value === null ? (
          <Typography sx={SUMMARY_VALUE_STYLE}>—</Typography>
        ) : (
          <CurrencyText value={roundForDisplay(value)} {...ILS_DISPLAY} sx={SUMMARY_VALUE_STYLE} />
        )
      }
      profitPill={pl !== null && plPct !== null && <ProfitPill pl={pl} plPct={plPct} />}
      breakdownBar={value !== null && <ValueBreakdownBar invested={invested} value={value} />}
      invested={
        <CurrencyText value={roundForDisplay(invested)} {...ILS_DISPLAY} sx={SUMMARY_STAT_STYLE} />
      }
      profit={
        pl === null ? (
          <Typography sx={SUMMARY_STAT_STYLE}>—</Typography>
        ) : (
          <CurrencyText
            value={roundForDisplay(pl)}
            {...ILS_DISPLAY}
            hasSign
            hasColor
            sx={SUMMARY_STAT_STYLE}
          />
        )
      }
    />
  );
};

export default PortfolioSummaryCard;

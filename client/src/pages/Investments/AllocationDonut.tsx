import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import DonutRing, { DonutSegment } from '@/pages/Investments/DonutRing';
import {
  ALLOCATION_DONUT,
  ALLOCATION_ROW,
  ALLOCATION_SECTION,
  SMALL_TEXT_STYLE,
} from '@/pages/Investments/styles';
import { FundColor, OTHER_FUND_COLOR } from '@/theme/investmentColors';
import type { InvestmentFundDto } from '@/types/Investment';
import { formatWholePercent, ILS_DISPLAY, roundForDisplay } from '@/utils/investmentFormat';

interface AllocationDonutProps {
  funds: InvestmentFundDto[];
  colors: Map<string, FundColor>;
}

interface AllocationRow {
  key: string;
  label: string;
  color: string;
  value: number;
  share: number;
}

const OTHER_KEY = '__other__';

const toRows = (funds: InvestmentFundDto[], colors: Map<string, FundColor>, otherLabel: string) => {
  const priced = funds.filter(fund => fund.valueIls !== null && fund.allocationPct !== null);
  const named = priced.filter(fund => colors.get(fund.yahooSymbol) !== OTHER_FUND_COLOR);
  const rest = priced.filter(fund => colors.get(fund.yahooSymbol) === OTHER_FUND_COLOR);

  const rows: AllocationRow[] = named.map(fund => ({
    key: fund.yahooSymbol,
    label: fund.badge,
    color: colors.get(fund.yahooSymbol)?.main ?? OTHER_FUND_COLOR.main,
    value: fund.valueIls as number,
    share: fund.allocationPct as number,
  }));

  if (rest.length > 0) {
    rows.push({
      key: OTHER_KEY,
      label: otherLabel,
      color: OTHER_FUND_COLOR.main,
      value: rest.reduce((sum, fund) => sum + (fund.valueIls as number), 0),
      share: rest.reduce((sum, fund) => sum + (fund.allocationPct as number), 0),
    });
  }

  return rows;
};

const AllocationDonut = ({ funds, colors }: AllocationDonutProps) => {
  const { t } = useTranslation('investments');
  const rows = toRows(funds, colors, t('allocation.other'));
  const segments: DonutSegment[] = rows.map(row => ({
    key: row.key,
    value: row.value,
    color: row.color,
  }));

  return (
    <SectionLayout {...ALLOCATION_SECTION} title={t('allocation.title')}>
      <Row spacing={2} alignItems="center" justifyContent="space-between">
        <Column spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
          {rows.map(row => (
            <Column key={row.key} spacing={0.25}>
              <ListRowLayout
                {...ALLOCATION_ROW}
                icon={
                  <Typography
                    component="span"
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: row.color,
                      flexShrink: 0,
                    }}
                  />
                }
                title={row.label}
              />
              <Row spacing={0.5} alignItems="baseline" dir="ltr">
                <Typography color="text.secondary" sx={SMALL_TEXT_STYLE}>
                  {`${formatWholePercent(row.share)} ·`}
                </Typography>
                <CurrencyText
                  value={roundForDisplay(row.value)}
                  {...ILS_DISPLAY}
                  color="text.secondary"
                  sx={SMALL_TEXT_STYLE}
                />
              </Row>
            </Column>
          ))}
        </Column>
        <DonutRing
          segments={segments}
          size={ALLOCATION_DONUT.size}
          strokeWidth={ALLOCATION_DONUT.strokeWidth}
        >
          <Typography sx={{ fontSize: '1.375rem', fontWeight: 700, lineHeight: 1 }}>
            {funds.length}
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: '0.6875rem' }}>
            {t('allocation.funds', { count: funds.length })}
          </Typography>
        </DonutRing>
      </Row>
    </SectionLayout>
  );
};

export default AllocationDonut;

import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import FundBadge from '@/pages/Investments/FundBadge';
import PurchaseCardLayout from '@/pages/Investments/PurchaseCardLayout';
import PurchaseMoney from '@/pages/Investments/PurchaseMoney';
import Sparkline from '@/pages/Investments/Sparkline';
import { PURCHASE_PROFIT_STYLE, SPARKLINE_HEIGHT } from '@/pages/Investments/styles';
import TrendPercent from '@/pages/Investments/TrendPercent';
import type { FundColor } from '@/theme/investmentColors';
import type { InvestmentPurchaseViewDto } from '@/types/Investment';
import { formatIsoDate, ILS_DISPLAY, roundForDisplay } from '@/utils/investmentFormat';

interface PurchaseCardProps {
  purchase: InvestmentPurchaseViewDto;
  color: FundColor;
  trend: number[];
  onEdit?: (id: string) => void;
}

const PurchaseCard = ({ purchase, color, trend, onEdit }: PurchaseCardProps) => {
  const { t } = useTranslation('investments');
  const { plIls, plPctIls } = purchase;
  const hasProfit = plIls !== null && plPctIls !== null;

  return (
    <PurchaseCardLayout
      title={purchase.displayName}
      onClick={onEdit && (() => onEdit(purchase.id))}
      badge={<FundBadge label={purchase.badge} color={color} />}
      date={formatIsoDate(purchase.date)}
      priceDate={
        purchase.priceDate !== purchase.date && (
          <Typography color="text.secondary" sx={{ fontSize: '0.6875rem' }}>
            {t('purchases.priceFrom', { date: formatIsoDate(purchase.priceDate) })}
          </Typography>
        )
      }
      valueToday={
        <PurchaseMoney
          ils={purchase.valueTodayIls}
          original={purchase.valueToday}
          currency={purchase.currency}
          isBold
        />
      }
      profit={
        hasProfit && (
          <>
            <CurrencyText
              value={roundForDisplay(plIls)}
              {...ILS_DISPLAY}
              hasSign
              hasColor
              sx={PURCHASE_PROFIT_STYLE}
            />
            <TrendPercent pl={plIls} plPct={plPctIls} />
          </>
        )
      }
      invested={
        <PurchaseMoney
          ils={purchase.amountIls}
          original={purchase.amount}
          currency={purchase.currency}
          isBold
        />
      }
      sparkline={
        <Sparkline values={trend} isLoss={hasProfit ? plIls < 0 : null} height={SPARKLINE_HEIGHT} />
      }
    />
  );
};

export default PurchaseCard;

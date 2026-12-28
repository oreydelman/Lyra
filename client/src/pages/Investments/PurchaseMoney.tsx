import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { ORIGINAL_AMOUNT_STYLE } from '@/pages/Investments/styles';
import type { PurchaseCurrency } from '@/types/Investment';
import { displayOf, ILS_DISPLAY, roundForDisplay } from '@/utils/investmentFormat';

interface PurchaseMoneyProps {
  ils: number | null;
  original: number | null;
  currency: PurchaseCurrency;
  isBold?: boolean;
  alignment?: 'flex-start' | 'flex-end';
}

const PurchaseMoney = ({
  ils,
  original,
  currency,
  isBold = false,
  alignment = 'flex-start',
}: PurchaseMoneyProps) => {
  if (ils === null) {
    return <Typography color="text.secondary">—</Typography>;
  }

  return (
    <Column alignItems={alignment}>
      <CurrencyText
        value={roundForDisplay(ils)}
        {...ILS_DISPLAY}
        sx={{ fontSize: 'inherit', fontWeight: isBold ? 700 : 400 }}
      />
      {currency === 'USD' && original !== null && (
        <CurrencyText
          value={roundForDisplay(original)}
          {...displayOf(currency)}
          color="text.secondary"
          sx={ORIGINAL_AMOUNT_STYLE}
        />
      )}
    </Column>
  );
};

export default PurchaseMoney;

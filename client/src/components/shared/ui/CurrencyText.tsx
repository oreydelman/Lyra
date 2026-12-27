import { Typography, TypographyProps } from '@mui/material';
import { RollingNumber } from '@oreydelman/myui/ui';

import { useAuth } from '@/providers/AuthProvider';
import { formatCurrency } from '@/utils/currency';

export interface CurrencyTextProps extends TypographyProps {
  value: number;
  currency?: string;
  locale?: string;
  hasColor?: boolean;
  hasSign?: boolean;
  isAnimated?: boolean;
}

const CurrencyText = ({
  value,
  currency,
  locale = 'he-IL',
  hasColor = false,
  hasSign = false,
  isAnimated = false,
  ...typographyProps
}: CurrencyTextProps) => {
  const { user } = useAuth();
  const resolvedCurrency = currency ?? user?.displayCurrency ?? 'ILS';

  const formattedCurrency = formatCurrency(value, resolvedCurrency, locale);

  const color = value >= 0 ? 'success.main' : 'error.main';
  const text = `${hasSign && value > 0 ? '+' : ''}${formattedCurrency}`;

  return (
    <Typography
      component="span"
      dir="ltr"
      {...typographyProps}
      color={hasColor ? color : typographyProps.color}
    >
      {isAnimated ? <RollingNumber text={text} /> : text}
    </Typography>
  );
};

export default CurrencyText;

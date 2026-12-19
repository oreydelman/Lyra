import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import CurrencyText from '@/components/shared/ui/CurrencyText';

import { getAmountWrapStyle, getStatCellStyle } from './styles';

interface MonthlyReportStatCellProps {
  label: string;
  value: number;
  color: string;
  subText?: string;
  hasSign?: boolean;
}

const MonthlyReportStatCell = ({
  label,
  value,
  color,
  subText,
  hasSign,
}: MonthlyReportStatCellProps) => (
  <Column spacing={0.5} sx={getStatCellStyle()}>
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
    <CurrencyText
      value={value}
      hasSign={hasSign}
      alignSelf="flex-start"
      color={color}
      fontWeight={700}
      sx={{ ...getAmountWrapStyle(), fontSize: { xs: '1.25rem', md: '1.4rem' } }}
    />
    {subText && (
      <Typography variant="body2" color="text.secondary">
        {subText}
      </Typography>
    )}
  </Column>
);

export default MonthlyReportStatCell;

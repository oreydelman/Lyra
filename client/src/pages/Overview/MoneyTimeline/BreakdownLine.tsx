import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { DETAIL_TEXT } from '@/pages/Overview/MoneyTimeline/styles';

interface BreakdownLineProps {
  label: string;
  amount: number;
}

const BreakdownLine = ({ label, amount }: BreakdownLineProps) => (
  <Row justifyContent="space-between" spacing={1}>
    <Typography {...DETAIL_TEXT}>{label}</Typography>
    <CurrencyText value={amount} {...DETAIL_TEXT} sx={{ flexShrink: 0 }} />
  </Row>
);

export default BreakdownLine;

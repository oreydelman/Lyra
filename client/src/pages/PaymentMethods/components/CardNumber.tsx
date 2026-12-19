import { Box } from '@mui/material';

import { getCardNumberStyle } from '@/pages/PaymentMethods/components/cardStackStyles';

interface CardNumberProps {
  lastDigits: string;
}

const CardNumber = ({ lastDigits }: CardNumberProps) => (
  <Box component="span" dir="ltr" aria-hidden sx={getCardNumberStyle()}>
    •••• •••• •••• {lastDigits}
  </Box>
);

export default CardNumber;

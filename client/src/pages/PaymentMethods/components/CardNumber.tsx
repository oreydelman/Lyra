import { Box } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import {
  getCardDigitsStyle,
  getCardDotGroupStyle,
  getCardDotStyle,
} from '@/pages/PaymentMethods/components/cardStackStyles';

interface CardNumberProps {
  lastDigits?: string;
}

const HIDDEN_GROUPS = 3;
const DOTS_PER_GROUP = 4;

const CardNumber = ({ lastDigits }: CardNumberProps) => (
  <Row alignItems="center" spacing={1.25} dir="ltr" aria-hidden>
    {Array.from({ length: HIDDEN_GROUPS }, (_, group) => (
      <Box key={group} sx={getCardDotGroupStyle()}>
        {Array.from({ length: DOTS_PER_GROUP }, (__, dot) => (
          <Box key={dot} sx={getCardDotStyle()} />
        ))}
      </Box>
    ))}
    {lastDigits ? (
      <Box component="span" sx={getCardDigitsStyle()}>
        {lastDigits}
      </Box>
    ) : (
      <Box sx={getCardDotGroupStyle()}>
        {Array.from({ length: DOTS_PER_GROUP }, (_, dot) => (
          <Box key={dot} sx={getCardDotStyle()} />
        ))}
      </Box>
    )}
  </Row>
);

export default CardNumber;

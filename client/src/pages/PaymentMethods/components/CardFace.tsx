import { Box, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import CardNumber from '@/pages/PaymentMethods/components/CardNumber';
import {
  getCardChipGlyphStyle,
  getCardContactlessStyle,
  getCardDetailStyle,
  getCardFaceStyle,
} from '@/pages/PaymentMethods/components/cardStackStyles';
import ContactlessMark from '@/pages/PaymentMethods/components/ContactlessMark';

interface CardFaceProps {
  lastDigits?: string;
  detail?: ReactNode;
  mark?: ReactNode;
}

const CardFace = ({ lastDigits, detail, mark }: CardFaceProps) => (
  <Column sx={getCardFaceStyle()}>
    <Row alignItems="center" dir="ltr" aria-hidden sx={{ gap: '2.6cqw' }}>
      <Box sx={getCardChipGlyphStyle()} />
      <ContactlessMark sx={getCardContactlessStyle()} />
    </Row>
    {lastDigits && <CardNumber lastDigits={lastDigits} />}
    <Row alignItems="flex-end" justifyContent="space-between">
      <Typography component="span" sx={getCardDetailStyle()}>
        {detail}
      </Typography>
      {mark && (
        <Box aria-hidden sx={{ display: 'flex', alignItems: 'center' }}>
          {mark}
        </Box>
      )}
    </Row>
  </Column>
);

export default CardFace;

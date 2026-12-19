import ContactlessOutlinedIcon from '@mui/icons-material/ContactlessOutlined';
import { Box, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import CardNumber from '@/pages/PaymentMethods/components/CardNumber';
import {
  getCardChipGlyphStyle,
  getCardContactlessStyle,
  getCardFaceStyle,
} from '@/pages/PaymentMethods/components/cardStackStyles';

interface CardFaceProps {
  lastDigits?: string;
  detail?: ReactNode;
  mark?: ReactNode;
}

const CardFace = ({ lastDigits, detail, mark }: CardFaceProps) => (
  <Column sx={getCardFaceStyle()}>
    <Row alignItems="center" spacing={1.25} dir="ltr" aria-hidden>
      <Box sx={getCardChipGlyphStyle()} />
      <ContactlessOutlinedIcon sx={getCardContactlessStyle()} />
    </Row>
    <CardNumber lastDigits={lastDigits} />
    <Row alignItems="flex-end" justifyContent="space-between">
      <Typography variant="caption" noWrap sx={{ minWidth: 0, opacity: 0.8 }}>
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

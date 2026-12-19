import { Box, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { MetricChip } from '@oreydelman/myui/ui';
import { KeyboardEvent, ReactNode } from 'react';

import CardFace from '@/pages/PaymentMethods/components/CardFace';
import {
  CARD_HEADER_HEIGHT,
  CardTone,
  getCardActionStyle,
  getCardCaptionStyle,
  getCardChipStyle,
  getCardStackStyle,
  getCardSurfaceStyle,
} from '@/pages/PaymentMethods/components/cardStackStyles';

export interface CardStackItem {
  id: string;
  title: string;
  badge?: string;
  lastDigits?: string;
  detail?: ReactNode;
  action?: ReactNode;
  tone?: CardTone;
  onClick?: () => void;
}

interface CardStackProps {
  items: CardStackItem[];
  mark?: ReactNode;
  sx?: object;
}

const isActivationKey = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';

// Lyra-only (not MyUI): a bank-card wallet look that only this page uses.
const CardStack = ({ items, mark, sx }: CardStackProps) => (
  // The front card is first in the DOM so assistive technology reads it first.
  <Column sx={[getCardStackStyle(), sx ?? {}]}>
    {items.map((item, index) => {
      const isFront = index === 0;
      const { onClick } = item;

      const activateOnKey = (event: KeyboardEvent) => {
        // Keys pressed on controls inside the card belong to those controls.
        if (event.target === event.currentTarget && isActivationKey(event)) {
          event.preventDefault();
          onClick?.();
        }
      };

      return (
        <Box
          key={item.id}
          role={onClick ? 'button' : undefined}
          tabIndex={onClick ? 0 : undefined}
          onClick={onClick}
          onKeyDown={onClick ? activateOnKey : undefined}
          sx={getCardSurfaceStyle({
            tone: item.tone ?? 'primary',
            isFront,
            zIndex: items.length - index,
            isClickable: Boolean(onClick),
          })}
        >
          <Row
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
            sx={{ height: CARD_HEADER_HEIGHT, position: 'relative' }}
          >
            <Row alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
              <Typography component="span" variant="subtitle2" fontWeight={600} noWrap>
                {item.title}
              </Typography>
              {item.badge && (
                <MetricChip label={item.badge} color="primary.light" sx={getCardChipStyle()} />
              )}
            </Row>
            <Box sx={getCardActionStyle()}>{item.action}</Box>
          </Row>
          {isFront ? (
            <CardFace lastDigits={item.lastDigits} detail={item.detail} mark={mark} />
          ) : (
            <Typography component="div" variant="caption" noWrap sx={getCardCaptionStyle()}>
              {item.lastDigits && <span dir="ltr">•••• {item.lastDigits}</span>}
              {item.lastDigits && item.detail ? ' · ' : null}
              {item.detail}
            </Typography>
          )}
        </Box>
      );
    })}
  </Column>
);

export default CardStack;

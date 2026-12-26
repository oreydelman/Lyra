import { Box, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { MetricChip } from '@oreydelman/myui/ui';
import { KeyboardEvent, ReactNode } from 'react';

import {
  CARD_HEADER_HEIGHT,
  CardTone,
  getCardActionStyle,
  getCardCaptionStyle,
  getCardChipGlyphStyle,
  getCardChipStyle,
  getCardStackStyle,
  getCardSurfaceStyle,
} from '@/pages/PaymentMethods/components/cardStackStyles';

export interface CardStackItem {
  id: string;
  title: ReactNode;
  badge?: string;
  caption?: ReactNode;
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
              <Typography component="div" variant="subtitle2" fontWeight={600} noWrap>
                {item.title}
              </Typography>
              {item.badge && (
                <MetricChip label={item.badge} color="primary.light" sx={getCardChipStyle()} />
              )}
            </Row>
            <Box sx={getCardActionStyle()}>{item.action}</Box>
          </Row>
          {item.caption && (
            <Typography component="div" variant="caption" noWrap sx={getCardCaptionStyle()}>
              {item.caption}
            </Typography>
          )}
          {isFront && (
            <Row
              alignItems="center"
              justifyContent="space-between"
              sx={{ position: 'absolute', insetInline: 16, insetBlockEnd: 14 }}
            >
              <Box aria-hidden sx={getCardChipGlyphStyle()} />
              {mark && (
                <Box
                  aria-hidden
                  sx={{ color: 'primary.light', display: 'flex', alignItems: 'center' }}
                >
                  {mark}
                </Box>
              )}
            </Row>
          )}
        </Box>
      );
    })}
  </Column>
);

export default CardStack;

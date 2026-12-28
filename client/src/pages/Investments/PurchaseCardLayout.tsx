import { ButtonBase, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getPurchaseCardStyle, SMALL_TEXT_STYLE } from '@/pages/Investments/styles';

interface PurchaseCardLayoutProps {
  badge: ReactNode;
  date: ReactNode;
  priceDate?: ReactNode;
  valueToday: ReactNode;
  profit: ReactNode;
  invested: ReactNode;
  sparkline: ReactNode;
  title?: string;
  onClick?: () => void;
}

const PurchaseCardLayout = ({
  badge,
  date,
  priceDate,
  valueToday,
  profit,
  invested,
  sparkline,
  title,
  onClick,
}: PurchaseCardLayoutProps) => {
  const { t } = useTranslation('investments');

  return (
    <ButtonBase
      component="div"
      disabled={!onClick}
      onClick={onClick}
      title={title}
      sx={getPurchaseCardStyle(Boolean(onClick))}
    >
      <Column spacing={2} sx={{ width: '100%' }}>
        <Row justifyContent="space-between" alignItems="flex-start" spacing={1}>
          {badge}
          <Column alignItems="flex-end">
            <Typography component="div" color="text.secondary" dir="ltr" sx={SMALL_TEXT_STYLE}>
              {date}
            </Typography>
            {priceDate}
          </Column>
        </Row>
        <Row justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
          <Column spacing={0.25} alignItems="flex-start">
            <Typography color="text.secondary" sx={SMALL_TEXT_STYLE}>
              {t('purchases.columns.valueToday')}
            </Typography>
            <Column sx={{ fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.1 }}>
              {valueToday}
            </Column>
          </Column>
          {profit && (
            <Column spacing={0.75} alignItems="flex-start">
              {profit}
            </Column>
          )}
        </Row>
        <Row spacing={0.75} alignItems="baseline">
          <Typography color="text.secondary" sx={SMALL_TEXT_STYLE}>
            {t('purchases.columns.invested')}
          </Typography>
          {invested}
        </Row>
        {sparkline}
      </Column>
    </ButtonBase>
  );
};

export default PurchaseCardLayout;

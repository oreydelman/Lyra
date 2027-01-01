import { Card, CardContent, Grid, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useIsMobile } from '@/hooks/common/useIsMobile';
import { DASHBOARD_CARD_PADDING } from '@/pages/Overview/styles';

interface BudgetsCardProps {
  children: ReactNode;
}

const BudgetsCard = ({ children }: BudgetsCardProps) => {
  const { t } = useTranslation('overview');
  const isMobile = useIsMobile();

  return (
    <Grid size={{ xs: 12, md: 6, lg: 4 }} sx={{ display: 'flex', minHeight: 0 }}>
      <Card sx={{ height: '100%', display: 'flex', flex: 1, minHeight: 0, minWidth: 0 }}>
        <CardContent
          sx={{
            height: '100%',
            display: 'flex',
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            p: DASHBOARD_CARD_PADDING,
            '&:last-child': {
              pb: DASHBOARD_CARD_PADDING,
            },
          }}
        >
          <Column height={'100%'} spacing={2} sx={{ flex: 1, minHeight: 0, minWidth: 0 }}>
            <Typography variant="h5" color="text.primary" align={isMobile ? 'center' : undefined}>
              {t('budgetWatch.title')}
            </Typography>
            {children}
          </Column>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default BudgetsCard;

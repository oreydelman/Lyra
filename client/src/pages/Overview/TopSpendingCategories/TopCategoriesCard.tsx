import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ViewAllLink } from '@oreydelman/myui/ui';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { DASHBOARD_CARD_PADDING } from '@/pages/Overview/styles';
import { CHART_ROW_HEIGHT } from '@/pages/Overview/TopSpendingCategories/chartGeometry';

interface TopCategoriesCardProps {
  viewAllUrl?: string;
  rowCount: number;
  children: ReactNode;
}

const TopCategoriesCard = ({ viewAllUrl, rowCount, children }: TopCategoriesCardProps) => {
  const { t } = useTranslation('overview');

  return (
    <Grid size={{ xs: 12, md: 6, lg: 4 }} sx={{ display: 'flex', minHeight: 0 }}>
      <Card
        sx={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flex: 1,
          minHeight: 0,
        }}
      >
        <CardContent
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            position: 'relative',
            p: DASHBOARD_CARD_PADDING,
            '&:last-child': { pb: DASHBOARD_CARD_PADDING },
          }}
        >
          <Row
            alignItems="center"
            justifyContent="space-between"
            columnGap={1}
            sx={{ mb: 2.5, flexShrink: 0 }}
          >
            <Typography variant="h5" color="text.primary" sx={{ minWidth: 0 }}>
              {t('topSpendingCategories.title')}
            </Typography>
            {viewAllUrl && (
              <ViewAllLink to={viewAllUrl} label={t('topSpendingCategories.viewAll')} />
            )}
          </Row>
          <Box
            sx={{
              flex: 1,
              minHeight: rowCount * CHART_ROW_HEIGHT,
              display: 'flex',
              alignItems: 'center',
              '& *:focus:not(:focus-visible)': { outline: 'none' },
            }}
          >
            {children}
          </Box>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default TopCategoriesCard;

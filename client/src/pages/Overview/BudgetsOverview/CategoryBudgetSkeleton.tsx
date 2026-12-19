import { Card, CardContent, Grid, LinearProgress, Skeleton, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { DASHBOARD_CARD_PADDING } from '@/pages/Overview/styles';

const CategoriesBudgetSkeleton = () => {
  const { t } = useTranslation('overview');

  return (
    <Grid size={{ xs: 12, md: 6, lg: 4 }}>
      <Card sx={{ height: '100%' }}>
        <CardContent
          sx={{ height: '100%', p: DASHBOARD_CARD_PADDING, '&:last-child': { pb: DASHBOARD_CARD_PADDING } }}
        >
          <Column spacing={2}>
            <Typography variant="h5" color="text.secondary">
              {t('budgetWatch.title')}
            </Typography>
            {[1, 2, 3].map(i => (
              <Column key={i} spacing={0.5}>
                <Row spacing={1} alignItems="center">
                  <Skeleton variant="circular" width={20} height={20} />
                  <Skeleton variant="text" width={80} height={20} />
                </Row>
                <Column>
                  <Row justifyContent="space-between">
                    <Typography variant="caption" color="text.secondary">
                      ₪— / ₪—
                    </Typography>
                    <Typography variant="caption" fontWeight={700}>
                      —%
                    </Typography>
                  </Row>
                  <LinearProgress
                    variant="determinate"
                    value={0}
                    sx={{
                      height: 10,
                      borderRadius: 3,
                      bgcolor: 'rgba(255,255,255,0.08)',
                    }}
                  />
                </Column>
              </Column>
            ))}
          </Column>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default CategoriesBudgetSkeleton;

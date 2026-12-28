import { Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

const ChartTitle = ({ categoryName }: { categoryName: ReactNode }) => {
  const { t } = useTranslation('categoryTrends');

  return (
    <Typography variant="subtitle2" component="div" color="text.secondary">
      {categoryName} · {t('chart.title')}
    </Typography>
  );
};

export default ChartTitle;

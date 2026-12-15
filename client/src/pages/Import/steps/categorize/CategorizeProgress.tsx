import { LinearProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';

interface CategorizeProgressProps {
  categorizedCount: number;
  total: number;
}

const CategorizeProgress = ({ categorizedCount, total }: CategorizeProgressProps) => {
  const { t } = useTranslation('transactions');
  const progress = total > 0 ? (categorizedCount / total) * 100 : 0;

  return (
    <Column spacing={0.5}>
      <Row justifyContent="space-between">
        <Typography variant="body2" color="text.secondary">
          {t('importWizard.categorize.progress', { categorized: categorizedCount, total })}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {Math.round(progress)}%
        </Typography>
      </Row>
      <LinearProgress variant="determinate" value={progress} sx={{ borderRadius: 1, height: 6 }} />
    </Column>
  );
};

export default CategorizeProgress;

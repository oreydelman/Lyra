import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { getUndoSummaryStyle } from '@/components/features/mcp/categoryChanges/styles';

interface UndoSummaryProps {
  restoredCount: number;
  skippedCount: number;
}

const UndoSummary = ({ restoredCount, skippedCount }: UndoSummaryProps) => {
  const { t } = useTranslation('mcp');
  const parts = [
    t('categoryChanges.restored', { count: restoredCount }),
    ...(skippedCount > 0 ? [t('categoryChanges.skipped', { count: skippedCount })] : []),
  ];

  return (
    <Typography
      variant="body2"
      {...(skippedCount > 0
        ? { sx: getUndoSummaryStyle }
        : { color: 'text.secondary', sx: { mt: 1.5, mb: 1.25 } })}
    >
      {parts.join(' ')}
    </Typography>
  );
};

export default UndoSummary;

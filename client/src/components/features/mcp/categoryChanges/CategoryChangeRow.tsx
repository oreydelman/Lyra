import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Typography, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { getChangeRowStyle } from '@/components/features/mcp/categoryChanges/styles';
import { McpCategoryChange } from '@/types/McpCategoryBatch';

const CategoryChangeRow = ({ change }: { change: McpCategoryChange }) => {
  const { t } = useTranslation('mcp');
  const { direction } = useTheme();
  const Arrow = direction === 'rtl' ? ArrowBackIcon : ArrowForwardIcon;
  const when = change.isFuturePayments
    ? t('categoryChanges.allUpcoming')
    : change.date && dayjs(change.date).format('DD/MM');

  return (
    <Column component="li" spacing={0.5} sx={getChangeRowStyle()}>
      <Row spacing={1.5} alignItems="baseline" justifyContent="space-between">
        <Typography variant="body2" fontWeight={600} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          {change.name || '—'}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
          {when}
        </Typography>
      </Row>
      <Row spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
        <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
          {change.from ?? t('categoryChanges.noCategory')}
        </Typography>
        <Arrow color="primary" sx={{ fontSize: 16 }} />
        <Typography variant="body2" fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>
          {change.to}
        </Typography>
      </Row>
      {change.skipReason && (
        <Typography variant="caption" color="text.secondary">
          {t(`categoryChanges.skipReasons.${change.skipReason}`)}
        </Typography>
      )}
    </Column>
  );
};

export default CategoryChangeRow;

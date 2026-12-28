import HistoryIcon from '@mui/icons-material/History';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

const CategoryChangesEmptyState = () => {
  const { t } = useTranslation('mcp');

  return (
    <Column
      spacing={1.5}
      alignItems="center"
      textAlign="center"
      sx={{
        py: 3,
        px: 2,
        border: 1,
        borderColor: 'divider',
        borderStyle: 'dashed',
        borderRadius: 2,
      }}
    >
      <HistoryIcon sx={{ fontSize: '2.25rem', color: 'primary.main', opacity: 0.85 }} />
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 380 }}>
        {t('categoryChanges.empty')}
      </Typography>
    </Column>
  );
};

export default CategoryChangesEmptyState;

import { Box, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

const FALLBACK_COLOR = '#9ca3af';

interface HouseholdContextCardProps {
  name: ReactNode;
  color?: string;
}

const HouseholdContextCard = ({ name, color }: HouseholdContextCardProps) => {
  const { t } = useTranslation('user');
  const theme = useTheme();
  const accent = color || FALLBACK_COLOR;

  return (
    <Row
      spacing={1.5}
      alignItems="center"
      sx={{
        width: '100%',
        backgroundColor: alpha(theme.palette.text.primary, 0.04),
        border: `1px solid ${alpha(theme.palette.text.primary, 0.06)}`,
        borderRadius: 2,
        px: 1.5,
        py: 1.25,
      }}
    >
      <Box
        aria-hidden
        sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: accent, flexShrink: 0 }}
      />
      <Column sx={{ minWidth: 0, flex: 1, textAlign: 'start' }}>
        <Typography
          variant="body2"
          component="div"
          fontWeight={600}
          sx={{
            color: 'text.primary',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t('sharedHousehold.landing.householdSubtitle')}
        </Typography>
      </Column>
    </Row>
  );
};

export default HouseholdContextCard;

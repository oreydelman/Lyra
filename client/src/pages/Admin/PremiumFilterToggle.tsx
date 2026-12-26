import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import {
  getToggleButtonGroupStyles,
  getToggleButtonStyles,
} from '@/components/shared/inputs/TypeToggleField/styles';

export type UserFilter = 'all' | 'premium';

interface PremiumFilterToggleProps {
  value: UserFilter;
  onChange?: (filter: UserFilter) => void;
  premiumCount?: number;
}

const FILTERS: UserFilter[] = ['all', 'premium'];

// Not MyUI: the installed SegmentedToggle does not slide between options.
const PremiumFilterToggle = ({ value, onChange, premiumCount }: PremiumFilterToggleProps) => {
  const { t } = useTranslation('admin');
  const theme = useTheme();
  const color = theme.palette.primary.main;

  const chooseFilter = (_: MouseEvent<HTMLElement>, filter: UserFilter | null) => {
    if (filter) {
      onChange?.(filter);
    }
  };

  return (
    <ToggleButtonGroup
      exclusive
      disabled={!onChange}
      value={value}
      onChange={chooseFilter}
      aria-label={t('allUsers.filterLabel')}
      sx={getToggleButtonGroupStyles(color, FILTERS.indexOf(value), FILTERS.length)}
    >
      {FILTERS.map(filter => (
        <ToggleButton
          key={filter}
          value={filter}
          sx={{ ...getToggleButtonStyles(value === filter, color), width: 130 }}
        >
          {t(`allUsers.filter.${filter}`, { count: premiumCount ?? '…' })}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

export default PremiumFilterToggle;

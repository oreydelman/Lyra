import { Button, Divider, Popover, useTheme } from '@mui/material';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import FilterColumn from '@/pages/Transactions/TransactionsFilters/FilterColumn';
import FilterSplitView from '@/pages/Transactions/TransactionsFilters/FilterSplitView';
import { getFiltersPopoverStyle } from '@/pages/Transactions/TransactionsFilters/styles';
import { useFilterSections } from '@/pages/Transactions/TransactionsFilters/useFilterSections';

interface TransactionFiltersPopoverProps {
  anchorEl: HTMLElement | null;
  closePopover: () => void;
}

const TransactionFiltersPopover = ({ anchorEl, closePopover }: TransactionFiltersPopoverProps) => {
  const { t } = useTranslation('transactions');
  const theme = useTheme();
  const isSmallScreen = useIsSmallScreen();
  const sections = useFilterSections();
  const { activeFilterCount, resetFilters } = useTransactionPageData();
  // Popover positions are computed in script, so the RTL style plugin can't mirror them.
  const endSide = theme.direction === 'rtl' ? 'left' : 'right';

  useBackLayer(!!anchorEl, closePopover);

  return (
    <Popover
      open={!!anchorEl}
      anchorEl={anchorEl}
      onClose={closePopover}
      anchorOrigin={{ vertical: 'bottom', horizontal: endSide }}
      transformOrigin={{ vertical: 'top', horizontal: endSide }}
      slotProps={{ paper: { sx: getFiltersPopoverStyle(isSmallScreen) } }}
    >
      {isSmallScreen ? (
        <FilterSplitView sections={sections} />
      ) : (
        <Row divider={<Divider orientation="vertical" flexItem />} sx={{ flex: 1, minHeight: 0 }}>
          {sections.map(({ key, ...section }) => (
            <FilterColumn key={key} {...section} />
          ))}
        </Row>
      )}
      <Divider />
      <Column alignItems="flex-start" sx={{ p: 1 }}>
        <Button variant="text" onClick={resetFilters} disabled={activeFilterCount === 0}>
          {t('filters.reset')}
        </Button>
      </Column>
    </Popover>
  );
};

export default TransactionFiltersPopover;

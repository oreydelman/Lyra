import { Badge, Checkbox, Divider, FormControlLabel, Popover, Typography } from '@mui/material';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { Column, Row } from '@oreydelman/myui/layout';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useOpen } from '@/hooks/common/useOpen';
import FundBadge from '@/pages/Investments/FundBadge';
import FundFilterTrigger from '@/pages/Investments/FundFilterTrigger';
import { FundColor, OTHER_FUND_COLOR } from '@/theme/investmentColors';
import type { InvestmentFundDto } from '@/types/Investment';

interface FundFilterDropdownProps {
  funds: InvestmentFundDto[];
  colors: Map<string, FundColor>;
  selectedSymbols: string[];
  isAllSelected: boolean;
  onSelectAll: () => void;
  onToggleFund: (symbol: string) => void;
}

const FundFilterDropdown = ({
  funds,
  colors,
  selectedSymbols,
  isAllSelected,
  onSelectAll,
  onToggleFund,
}: FundFilterDropdownProps) => {
  const { t } = useTranslation('investments');
  const [isOpen, openMenu, closeMenu] = useOpen();
  const anchorRef = useRef<HTMLButtonElement>(null);

  useBackLayer(isOpen, closeMenu);

  const label = isAllSelected
    ? t('filter.allFunds')
    : funds
        .filter(fund => selectedSymbols.includes(fund.yahooSymbol))
        .map(fund => fund.badge)
        .join(', ');

  return (
    <>
      <FundFilterTrigger
        ref={anchorRef}
        onClick={openMenu}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        label={label}
        count={
          <Badge
            badgeContent={selectedSymbols.length}
            color="primary"
            sx={{ '& .MuiBadge-badge': { position: 'static', transform: 'none' } }}
          />
        }
      />
      <Popover
        open={isOpen}
        anchorEl={anchorRef.current}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: { sx: { borderRadius: '12px', mt: 0.5, minWidth: 240, p: 1 } } }}
      >
        <Column>
          <FormControlLabel
            label={t('filter.allFunds')}
            control={<Checkbox checked={isAllSelected} onChange={onSelectAll} />}
          />
          <Divider sx={{ my: 0.5 }} />
          {funds.map(fund => (
            <FormControlLabel
              key={fund.yahooSymbol}
              control={
                <Checkbox
                  checked={selectedSymbols.includes(fund.yahooSymbol)}
                  onChange={() => onToggleFund(fund.yahooSymbol)}
                />
              }
              label={
                <Row spacing={1} alignItems="center">
                  <FundBadge
                    label={fund.badge}
                    color={colors.get(fund.yahooSymbol) ?? OTHER_FUND_COLOR}
                  />
                  <Typography noWrap sx={{ fontSize: '0.8125rem', maxWidth: 160 }}>
                    {fund.displayName}
                  </Typography>
                </Row>
              }
            />
          ))}
        </Column>
      </Popover>
    </>
  );
};

export default FundFilterDropdown;

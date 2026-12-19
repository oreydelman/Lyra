import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { MultiSelectChipItem } from '@/components/shared/inputs/MultiSelectChip/MultiSelectChipList';
import { bankAccountIconMap } from '@/constants/BankAccountIcons';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { getAccountDisplayName } from '@/utils/entities/account';

export const useAccountFilterItems = (): MultiSelectChipItem[] => {
  const { t } = useTranslation('accounts');
  const { accounts } = useAccounts();

  return accounts.map(account => {
    const AccountIcon = (account.icon && bankAccountIconMap[account.icon]) || AccountBalanceIcon;

    return {
      id: account._id,
      renderRow: () => (
        <Row spacing={1.5} alignItems="center" minWidth={0}>
          <AccountIcon sx={{ fontSize: '20px', color: 'text.secondary' }} />
          <Typography variant="body2" noWrap>
            {getAccountDisplayName(account, t)}
          </Typography>
        </Row>
      ),
    };
  });
};

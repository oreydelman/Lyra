import { alpha, MenuItem, TextField, useTheme } from '@mui/material';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { ChangeEvent } from 'react';

import AccountMenuItem from '@/components/features/accounts/AccountMenuItem';
import { useOpen } from '@/hooks/common/useOpen';
import { ACCOUNT_SELECT_SIZE } from '@/pages/Overview/MonthlyFinancialOverview/styles';
import { AccountDto } from '@/types/Account';

interface AccountSelectProps {
  accounts: AccountDto[];
  account: AccountDto;
  selectAccount: (account: AccountDto) => void;
}

const AccountSelect = ({ accounts, account, selectAccount }: AccountSelectProps) => {
  const theme = useTheme();
  const [isOpen, openList, closeList] = useOpen();

  useBackLayer(isOpen, closeList);

  const changeAccount = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = accounts.find(a => a._id === e.target.value);

    if (selected) {
      selectAccount(selected);
    }
  };

  return (
    <TextField
      select
      slotProps={{ select: { open: isOpen, onOpen: openList, onClose: closeList } }}
      value={account._id}
      onChange={changeAccount}
      sx={{
        width: ACCOUNT_SELECT_SIZE.width,
        minWidth: 0,
        '& .MuiOutlinedInput-root': {
          height: ACCOUNT_SELECT_SIZE.height,
          borderRadius: ACCOUNT_SELECT_SIZE.borderRadius,
          backgroundColor: alpha(theme.palette.background.paper, 0.4),
        },
      }}
    >
      {accounts.map(option => (
        <MenuItem key={option._id} value={option._id}>
          <AccountMenuItem account={option} />
        </MenuItem>
      ))}
    </TextField>
  );
};

export default AccountSelect;

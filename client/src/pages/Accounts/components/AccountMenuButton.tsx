import { Row } from '@oreydelman/myui/layout';
import { MenuTriggerButton } from '@oreydelman/myui/ui';
import { MouseEvent, useState } from 'react';

import AccountCardMenu from '@/pages/Accounts/components/AccountCard/AccountCardMenu';
import { AccountDto } from '@/types/Account';

interface AccountMenuButtonProps {
  account: AccountDto;
}

const keepPressInsideMenu = (event: MouseEvent) => event.stopPropagation();

const AccountMenuButton = ({ account }: AccountMenuButtonProps) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const openMenu = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const closeMenu = () => setAnchorEl(null);

  return (
    // Portaled menus still bubble React events to the clickable card around the button.
    <Row onClick={keepPressInsideMenu}>
      <MenuTriggerButton onClick={openMenu} />
      <AccountCardMenu
        account={account}
        open={Boolean(anchorEl)}
        handleMenuClose={closeMenu}
        anchorEl={anchorEl}
      />
    </Row>
  );
};

export default AccountMenuButton;

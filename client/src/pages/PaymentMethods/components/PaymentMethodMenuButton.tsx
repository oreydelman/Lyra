import { Row } from '@oreydelman/myui/layout';
import { MenuTriggerButton } from '@oreydelman/myui/ui';
import { MouseEvent, useState } from 'react';

import PaymentMethodCardMenu from '@/pages/PaymentMethods/components/PaymentMethodCard/PaymentMethodCardMenu';
import { PaymentMethodDto } from '@/types/PaymentMethod';

interface PaymentMethodMenuButtonProps {
  paymentMethod: PaymentMethodDto;
}

const keepPressInsideMenu = (event: MouseEvent) => event.stopPropagation();

const PaymentMethodMenuButton = ({ paymentMethod }: PaymentMethodMenuButtonProps) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const openMenu = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const closeMenu = () => setAnchorEl(null);

  return (
    // Portaled menus still bubble React events to the clickable card around the button.
    <Row onClick={keepPressInsideMenu}>
      <MenuTriggerButton onClick={openMenu} />
      <PaymentMethodCardMenu
        paymentMethod={paymentMethod}
        open={Boolean(anchorEl)}
        handleMenuClose={closeMenu}
        anchorEl={anchorEl}
      />
    </Row>
  );
};

export default PaymentMethodMenuButton;

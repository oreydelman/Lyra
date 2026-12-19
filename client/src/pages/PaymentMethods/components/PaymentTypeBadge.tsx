import { PaymentMethodType } from '@lyra/shared';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import LanguageIcon from '@mui/icons-material/Language';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { Row } from '@oreydelman/myui/layout';

import { getRaisedBadgeStyle } from '@/pages/PaymentMethods/components/styles';

const TYPE_ICONS: Record<PaymentMethodType, typeof CreditCardIcon> = {
  'Credit Card': CreditCardIcon,
  Debit: CreditCardIcon,
  'Bank Transfer': AccountBalanceIcon,
  Checks: ReceiptLongIcon,
  'Standing Order': AutorenewIcon,
  Bit: PhoneIphoneIcon,
  PayBox: AccountBalanceWalletOutlinedIcon,
  PayPal: LanguageIcon,
  Cash: PaymentsOutlinedIcon,
};

const PaymentTypeBadge = ({ type }: { type: PaymentMethodType }) => {
  const TypeIcon = TYPE_ICONS[type] ?? CreditCardIcon;

  return (
    <Row alignItems="center" justifyContent="center" sx={getRaisedBadgeStyle()}>
      <TypeIcon sx={{ fontSize: 20 }} />
    </Row>
  );
};

export default PaymentTypeBadge;

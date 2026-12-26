import { Avatar, MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import VerifiedStamp from '@/components/features/reconcile/VerifiedStamp';
import TileMenuButton from '@/components/shared/management/TileMenuButton';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import AccountCardMenu from '@/pages/Accounts/components/AccountCard/AccountCardMenu';
import AccountTileLayout, {
  ACCOUNT_BALANCE_TEXT,
} from '@/pages/Accounts/components/AccountTileLayout';
import { AccountDto } from '@/types/Account';
import { getAccountDisplayName } from '@/utils/entities/account';

interface AccountTileProps {
  account: AccountDto;
  selectAccount: (account: AccountDto) => void;
}

const AccountTile = ({ account, selectAccount }: AccountTileProps) => {
  const { t, i18n } = useTranslation('accounts');
  const accountName = getAccountDisplayName(account, t);
  const checkpointDate = account.checkpointDate
    ? new Date(account.checkpointDate).toLocaleDateString(i18n.language, {
        day: 'numeric',
        month: 'short',
      })
    : null;
  const openingBalanceHint = checkpointDate
    ? `${t('details.openingBalance')} · ${t('details.checkpointFrom')} ${checkpointDate}`
    : t('details.openingBalance');

  return (
    <AccountTileLayout
      isHighlighted={account.isPrimary}
      onClick={() => selectAccount(account)}
      avatar={<Avatar name={account.institution || accountName} size="small" />}
      institution={account.institution}
      menu={<TileMenuButton renderMenu={menu => <AccountCardMenu account={account} {...menu} />} />}
      name={accountName}
      badges={
        <>
          {account.isPrimary && <MetricChip label={t('details.primary')} />}
          {account.lastVerifiedAt && <VerifiedStamp date={account.lastVerifiedAt} />}
        </>
      }
      balance={
        <CurrencyText
          {...ACCOUNT_BALANCE_TEXT}
          value={account.balance}
          currency={account.currency}
        />
      }
      checkpointDate={checkpointDate}
      balanceHint={openingBalanceHint}
    />
  );
};

export default AccountTile;

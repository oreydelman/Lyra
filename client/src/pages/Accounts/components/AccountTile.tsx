import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { Avatar, MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import VerifiedStamp from '@/components/features/reconcile/VerifiedStamp';
import EntityTile from '@/components/shared/management/EntityTile';
import TileMenuButton from '@/components/shared/management/TileMenuButton';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import AccountCardMenu from '@/pages/Accounts/components/AccountCard/AccountCardMenu';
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
    <EntityTile
      isHighlighted={account.isPrimary}
      onClick={() => selectAccount(account)}
      sx={{ minHeight: 112, px: { xs: 1.25, md: 1.5 }, pt: 0.5, pb: 1.5 }}
    >
      <Column justifyContent="space-between" spacing={0.5} sx={{ height: '100%', minWidth: 0 }}>
        <Row alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
          <Avatar name={account.institution || accountName} size="small" />
          <Typography variant="caption" color="text.secondary" noWrap sx={{ flex: 1, minWidth: 0 }}>
            {account.institution}
          </Typography>
          <Row sx={{ marginInlineEnd: -1 }}>
            <TileMenuButton renderMenu={menu => <AccountCardMenu account={account} {...menu} />} />
          </Row>
        </Row>
        <Column spacing={0.5} sx={{ minWidth: 0 }}>
          <Row alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
            <Typography
              fontWeight={600}
              noWrap
              sx={{ fontSize: { xs: '0.875rem', md: '0.9375rem' } }}
            >
              {accountName}
            </Typography>
            {account.isPrimary && <MetricChip label={t('details.primary')} />}
            {account.lastVerifiedAt && <VerifiedStamp date={account.lastVerifiedAt} />}
          </Row>
          <Row
            alignItems="baseline"
            justifyContent="space-between"
            title={openingBalanceHint}
            sx={{ flexWrap: 'wrap', columnGap: 0.75 }}
          >
            <CurrencyText
              fontWeight={800}
              value={account.balance}
              currency={account.currency}
              sx={{ fontSize: { xs: '1rem', md: '1.125rem' } }}
            />
            {checkpointDate && (
              <Typography color="text.secondary" noWrap sx={{ fontSize: '0.6875rem' }}>
                {checkpointDate}
              </Typography>
            )}
          </Row>
        </Column>
      </Column>
    </EntityTile>
  );
};

export default AccountTile;

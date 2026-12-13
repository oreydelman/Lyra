import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { Avatar, ClickableCard, MetricChip } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import AccountMenuButton from '@/pages/Accounts/components/AccountMenuButton';
import { AccountDto } from '@/types/Account';
import { getAccountDisplayName } from '@/utils/entities/account';

interface AccountTileProps {
  account: AccountDto;
  selectAccount: (account: AccountDto) => void;
}

const AccountTile = ({ account, selectAccount }: AccountTileProps) => {
  const { t, i18n } = useTranslation('accounts');
  const accountName = getAccountDisplayName(account, t);
  const institution = account.institution || accountName;
  const checkpointDate = account.checkpointDate
    ? new Date(account.checkpointDate).toLocaleDateString(i18n.language, {
        day: 'numeric',
        month: 'short',
      })
    : null;

  return (
    <ClickableCard
      isHighlighted={account.isPrimary}
      onClick={() => selectAccount(account)}
      sx={{ height: '100%' }}
    >
      <Column spacing={1.25} sx={{ minWidth: 0 }}>
        <Row alignItems="center" justifyContent="space-between" spacing={1}>
          <Avatar name={institution} size="medium" />
          <AccountMenuButton account={account} />
        </Row>
        <Column spacing={0.25} sx={{ minWidth: 0 }}>
          <Typography variant="body2" fontWeight={700} noWrap>
            {institution}
          </Typography>
          <Row alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" noWrap>
              {accountName}
            </Typography>
            {account.isPrimary && <MetricChip label={t('details.primary')} />}
          </Row>
        </Column>
        <Column spacing={0}>
          <CurrencyText fontWeight={700} value={account.balance} currency={account.currency} />
          <Typography variant="caption" color="text.secondary" noWrap>
            {t('details.openingBalance')}
          </Typography>
          {checkpointDate && (
            <Typography variant="caption" color="text.secondary" noWrap>
              {t('details.checkpointFrom')} {checkpointDate}
            </Typography>
          )}
        </Column>
      </Column>
    </ClickableCard>
  );
};

export default AccountTile;

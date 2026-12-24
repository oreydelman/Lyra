import GppMaybeIcon from '@mui/icons-material/GppMaybe';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { IconButton, Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { formatLongDay } from '@/components/features/reconcile/formatDay';
import { getBalanceCheckStatus } from '@/components/features/reconcile/getBalanceCheckStatus';
import { AccountDto } from '@/types/Account';

interface BalanceCheckButtonProps {
  account: AccountDto;
  openCheck: () => void;
}

const APPEARANCE = {
  never: { Icon: VerifiedUserOutlinedIcon, color: 'default', labelKey: 'title' },
  current: { Icon: VerifiedUserIcon, color: 'success', labelKey: 'verifiedTooltip' },
  due: { Icon: GppMaybeIcon, color: 'warning', labelKey: 'dueTooltip' },
} as const;

// Plain MUI because MyUI has no icon button.
const BalanceCheckButton = ({ account, openCheck }: BalanceCheckButtonProps) => {
  const { t, i18n } = useTranslation('reconcile');
  const { lastVerifiedAt } = account;
  const { Icon, color, labelKey } = APPEARANCE[getBalanceCheckStatus(lastVerifiedAt)];
  const date = lastVerifiedAt ? formatLongDay(lastVerifiedAt, i18n.language) : '';
  const label = t(labelKey, { date });

  return (
    <Tooltip title={label} arrow>
      <IconButton
        size="small"
        aria-label={label}
        onClick={openCheck}
        color={color}
        // The negative margin keeps the label row, and so the card, from growing.
        sx={{ p: 0.5, my: -0.5 }}
      >
        <Icon sx={{ fontSize: '1rem' }} />
      </IconButton>
    </Tooltip>
  );
};

export default BalanceCheckButton;

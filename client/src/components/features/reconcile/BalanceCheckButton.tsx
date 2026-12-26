import GppMaybeIcon from '@mui/icons-material/GppMaybe';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { IconButton, Tooltip } from '@mui/material';
import { sizes } from '@oreydelman/myui/theme';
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

// Matches the "?" of InfoTooltip, so both balance labels have the same height.
const BUTTON_SIZE = 20;
const TAP_AREA_INSET = (BUTTON_SIZE - sizes.touchTarget) / 2;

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
        sx={{
          p: 0,
          width: BUTTON_SIZE,
          height: BUTTON_SIZE,
          // The theme gives every icon button the full tap size, which stretches the label row.
          minWidth: 0,
          minHeight: 0,
          flexShrink: 0,
          '&::after': { content: '""', position: 'absolute', inset: `${TAP_AREA_INSET}px` },
        }}
      >
        <Icon sx={{ fontSize: '1rem' }} />
      </IconButton>
    </Tooltip>
  );
};

export default BalanceCheckButton;

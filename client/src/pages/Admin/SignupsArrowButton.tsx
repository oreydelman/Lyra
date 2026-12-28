import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { getSignupsArrowStyle } from './styles';

interface SignupsArrowButtonProps {
  direction: 'older' | 'newer';
  onClick?: () => void;
}

const SignupsArrowButton = ({ direction, onClick }: SignupsArrowButtonProps) => {
  const { t } = useTranslation('admin');
  const Icon = direction === 'older' ? ChevronLeftIcon : ChevronRightIcon;

  return (
    <IconButton
      onClick={onClick}
      disabled={!onClick}
      aria-label={t(`signups.${direction}Days`)}
      sx={getSignupsArrowStyle()}
    >
      <Icon />
    </IconButton>
  );
};

export default SignupsArrowButton;

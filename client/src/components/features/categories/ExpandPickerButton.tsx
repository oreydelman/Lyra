import { IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface ExpandPickerButtonProps {
  onClick: () => void;
}

const ExpandPickerButton = ({ onClick }: ExpandPickerButtonProps) => {
  const { t } = useTranslation('a11y');

  return (
    <IconButton
      type="button"
      onClick={onClick}
      aria-label={t('showMoreOptions')}
      sx={{
        width: 36,
        height: 36,
        borderRadius: 1,
        border: '1px solid',
        borderColor: 'divider',
        fontSize: 14,
        color: 'text.secondary',
      }}
    >
      ···
    </IconButton>
  );
};

export default ExpandPickerButton;

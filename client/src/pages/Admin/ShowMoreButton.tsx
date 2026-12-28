import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface ShowMoreButtonProps {
  onClick: () => void;
  isLoading?: boolean;
}

const ShowMoreButton = ({ onClick, isLoading = false }: ShowMoreButtonProps) => {
  const { t } = useTranslation('admin');

  return (
    <Button fullWidth onClick={onClick} loading={isLoading}>
      {t('showMore')}
    </Button>
  );
};

export default ShowMoreButton;

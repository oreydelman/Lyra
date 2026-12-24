import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface ShowMoreButtonProps {
  hiddenCount: number;
  showMore: () => void;
}

// Lyra-only: MyUI has no paging control for a long list inside a dialog.
const ShowMoreButton = ({ hiddenCount, showMore }: ShowMoreButtonProps) => {
  const { t } = useTranslation('reconcile');

  if (hiddenCount <= 0) {
    return null;
  }

  return (
    <Button
      size="small"
      color="inherit"
      onClick={showMore}
      endIcon={<ExpandMoreIcon />}
      sx={{ alignSelf: 'center' }}
    >
      {t('ui.showMore', { count: hiddenCount })}
    </Button>
  );
};

export default ShowMoreButton;

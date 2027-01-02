import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { buildMoveExpensesUrl } from '@/constants/Routes';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import DialogStep from '@/pages/Categories/components/dialogs/DialogStep';
import { CategoryDto } from '@/types/Category';

interface OfferStepProps {
  title: string;
  category: CategoryDto;
  expenseCount: number;
  onSkip: () => void;
}

const OfferStep = ({ title, category, expenseCount, onSkip }: OfferStepProps) => {
  const { t } = useTranslation('categories');
  const getCategoryName = useCategoryName();
  const navigate = useNavigate();

  return (
    <DialogStep
      title={title}
      description={t('subs.offerText', { count: expenseCount, name: getCategoryName(category) })}
      actions={
        <>
          <Button variant="outlined" onClick={onSkip}>
            {t('subs.offerSkip')}
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate(buildMoveExpensesUrl(category._id))}
          >
            {t('subs.offerChoose')}
          </Button>
        </>
      }
    />
  );
};

export default OfferStep;

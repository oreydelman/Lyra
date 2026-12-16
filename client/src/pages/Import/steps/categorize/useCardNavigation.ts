import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useImportWizard } from '@/pages/Import/ImportWizardContext';

export const useCardNavigation = (isMultiCard: boolean) => {
  const { t } = useTranslation('transactions');
  const {
    cards,
    activeCardIndex,
    setActiveCardIndex,
    registerNextIntercept,
    registerPrevIntercept,
    setNextLabelOverride,
  } = useImportWizard();

  useEffect(() => {
    const clearNavigation = () => {
      registerNextIntercept(null);
      registerPrevIntercept(null);
      setNextLabelOverride(null);
    };

    if (!isMultiCard) {
      clearNavigation();

      return;
    }

    const hasNextCard = activeCardIndex < cards.length - 1;
    const hasPrevCard = activeCardIndex > 0;

    registerNextIntercept(() => {
      if (hasNextCard) {
        setActiveCardIndex(activeCardIndex + 1);
      }

      return hasNextCard;
    });

    registerPrevIntercept(() => {
      if (hasPrevCard) {
        setActiveCardIndex(activeCardIndex - 1);
      }

      return hasPrevCard;
    });

    setNextLabelOverride(hasNextCard ? t('importWizard.navigation.nextCard') : null);

    return clearNavigation;
  }, [
    isMultiCard,
    activeCardIndex,
    cards.length,
    registerNextIntercept,
    registerPrevIntercept,
    setActiveCardIndex,
    setNextLabelOverride,
    t,
  ]);
};

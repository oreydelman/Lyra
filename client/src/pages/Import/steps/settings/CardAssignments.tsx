import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import RHFGroupedSelect, { SelectOptionGroup } from '@/components/shared/inputs/RHFGroupedSelect';
import Column from '@/components/shared/layout/containers/Column';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import { UNKNOWN_CARD_KEY } from '@/pages/Import/types/importWizard';

interface CardAssignmentsProps {
  cardKeys: string[];
  groups: SelectOptionGroup[];
}

const CardAssignments = ({ cardKeys, groups }: CardAssignmentsProps) => {
  const { t } = useTranslation('transactions');
  const { preview } = useImportWizard();

  const getCardLabel = (cardKey: string) =>
    cardKey === UNKNOWN_CARD_KEY
      ? t('importWizard.settings.paymentMethodUnassigned')
      : t('importWizard.settings.paymentMethodPerCard', { last4: cardKey });

  return (
    <Column spacing={2}>
      {cardKeys.map(cardKey => (
        <Column key={cardKey} spacing={0.5}>
          <Typography variant="caption" color="text.secondary">
            {t('importWizard.settings.paymentMethodPerCardCount', {
              count: preview?.cardCounts?.[cardKey] ?? 0,
            })}
          </Typography>
          <RHFGroupedSelect
            name={`cardAssignments.${cardKey}`}
            label={getCardLabel(cardKey)}
            required
            groups={groups}
          />
        </Column>
      ))}
    </Column>
  );
};

export default CardAssignments;

import CheckIcon from '@mui/icons-material/Check';
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import RHFGroupedSelect, { SelectOptionGroup } from '@/components/shared/inputs/RHFGroupedSelect';
import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import { SINGLE_CARD_KEY } from '@/pages/Import/types/importWizard';

interface SinglePaymentMethodFieldProps {
  groups: SelectOptionGroup[];
  isAutoCreated: boolean;
}

const SUCCESS_COLOR = 'var(--color-text-success, success.main)';

const SinglePaymentMethodField = ({ groups, isAutoCreated }: SinglePaymentMethodFieldProps) => {
  const { t } = useTranslation('transactions');

  return (
    <Column spacing={0.75}>
      <RHFGroupedSelect
        name={`cardAssignments.${SINGLE_CARD_KEY}`}
        label={t('importWizard.settings.paymentMethod')}
        required
        groups={groups}
      />
      {isAutoCreated && (
        <Row spacing={0.5} alignItems="center" justifyContent="flex-end">
          <CheckIcon sx={{ fontSize: 14, color: SUCCESS_COLOR }} />
          <Typography variant="caption" sx={{ color: SUCCESS_COLOR }}>
            {t('importWizard.settings.bankStatementAutoCreated')}
          </Typography>
        </Row>
      )}
    </Column>
  );
};

export default SinglePaymentMethodField;

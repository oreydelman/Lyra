import { Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { InstallmentDto } from '@/types/Transaction';

interface InstallmentBadgeProps {
  installment: InstallmentDto;
}

const InstallmentBadge = ({ installment: { number, count } }: InstallmentBadgeProps) => {
  const { t } = useTranslation('transactions');

  return (
    <Chip
      label={t('installments.badge', { number, total: count })}
      size="small"
      variant="outlined"
      color="primary"
      sx={{ fontSize: '0.65rem', height: 18, flexShrink: 0 }}
    />
  );
};

export default InstallmentBadge;

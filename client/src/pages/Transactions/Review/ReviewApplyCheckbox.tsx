import { Checkbox } from '@mui/material';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

interface ReviewApplyCheckboxProps {
  name: string;
}

const ReviewApplyCheckbox = ({ name }: ReviewApplyCheckboxProps) => {
  const { control } = useFormContext();
  const { t } = useTranslation('transactions');

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Checkbox
          checked={!!field.value}
          onChange={(_, checked) => field.onChange(checked)}
          slotProps={{ input: { 'aria-label': t('review.applyToFuture') } }}
        />
      )}
    />
  );
};

export default ReviewApplyCheckbox;

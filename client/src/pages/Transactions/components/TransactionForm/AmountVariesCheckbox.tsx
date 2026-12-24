import { Checkbox, FormControlLabel, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface AmountVariesCheckboxProps {
  isChecked: boolean;
  onToggle: () => void;
}

const AmountVariesCheckbox = ({ isChecked, onToggle }: AmountVariesCheckboxProps) => {
  const { t } = useTranslation('transactions');

  return (
    <FormControlLabel
      control={<Checkbox size="small" checked={isChecked} onChange={onToggle} />}
      label={
        <>
          <Typography fontSize="0.9375rem">{t('fixed.amountVaries')}</Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            {t('fixed.amountVariesHint')}
          </Typography>
        </>
      }
      sx={{ mx: 0, minHeight: 44 }}
    />
  );
};

export default AmountVariesCheckbox;

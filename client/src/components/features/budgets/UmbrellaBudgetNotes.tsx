import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { UmbrellaBudgetItem } from '@/utils/entities/budget';

// What the umbrella's own bar can't show: spending outside the budget, and a sub that went over.
const UmbrellaBudgetNotes = ({ outside, overspentNames }: UmbrellaBudgetItem) => {
  const { t, i18n } = useTranslation('budgets');
  const formatAmount = useCurrencyFormatter();
  const joinNames = (names: string[]) => new Intl.ListFormat(i18n.language).format(names);

  return (
    <>
      {overspentNames.length > 0 && (
        <Row alignItems="center" spacing={0.75} color="error.main">
          <WarningAmberIcon sx={{ fontSize: 18 }} />
          <Typography variant="body2">
            {t('overIn', { names: joinNames(overspentNames) })}
          </Typography>
        </Row>
      )}
      {outside && (
        <Typography variant="body2" color="text.secondary">
          {t('withoutBudget', {
            amount: formatAmount(outside.spent),
            names: joinNames(outside.names),
          })}
        </Typography>
      )}
    </>
  );
};

export default UmbrellaBudgetNotes;

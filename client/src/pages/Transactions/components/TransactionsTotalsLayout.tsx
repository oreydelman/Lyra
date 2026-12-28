import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export const TOTAL_TEXT = { fontWeight: 600 } as const;

interface TransactionsTotalsLayoutProps {
  income: ReactNode;
  expenses: ReactNode;
  net: ReactNode;
}

const TransactionsTotalsLayout = ({ income, expenses, net }: TransactionsTotalsLayoutProps) => {
  const { t } = useTranslation('transactions');
  const totals = [
    { label: t('totals.income'), value: income },
    { label: t('totals.expenses'), value: expenses },
    { label: t('totals.net'), value: net },
  ];

  return (
    <Row spacing={{ xs: 2, md: 4 }} alignItems="center" flexWrap="wrap" useFlexGap>
      {totals.map(({ label, value }) => (
        <Row key={label} spacing={1} alignItems="baseline">
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
          {value}
        </Row>
      ))}
    </Row>
  );
};

export default TransactionsTotalsLayout;

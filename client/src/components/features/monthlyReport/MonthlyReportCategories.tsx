import { Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import { MonthlyReportSummary } from '@/hooks/monthlyReport/useMonthlyReportPopup';
import { getLargestCategoryAmount } from '@/utils/entities/monthlyReport';

import MonthlyReportCategoryRow from './MonthlyReportCategoryRow';

interface MonthlyReportCategoriesProps {
  summary: MonthlyReportSummary;
}

const MonthlyReportCategories = ({ summary }: MonthlyReportCategoriesProps) => {
  const { t } = useTranslation('common');
  const { topCategories, monthlyExpenses } = summary;
  const largestAmount = getLargestCategoryAmount(topCategories);

  return (
    <Column spacing={0.5}>
      <Typography variant="subtitle1" fontWeight={700}>
        {t('monthlyReport.whereDidItGo')}
      </Typography>
      <Column spacing={0}>
        {topCategories.map((category, index) => (
          <Fragment key={category.categoryId}>
            {index > 0 && <Divider />}
            <MonthlyReportCategoryRow
              category={category}
              largestAmount={largestAmount}
              totalExpenses={monthlyExpenses}
            />
          </Fragment>
        ))}
      </Column>
    </Column>
  );
};

export default MonthlyReportCategories;

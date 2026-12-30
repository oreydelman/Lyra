import { TransactionFormValues } from '@lyra/shared';
import { FormHelperText, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import EndDateField from '@/pages/Transactions/components/TransactionForm/EndDateField';
import { RecurringTemplateDto } from '@/types/RecurringTemplate';
import { getSeriesEndDay } from '@/utils/entities/recurringSeries';

interface SeriesEndSectionProps {
  template: RecurringTemplateDto;
}

const SeriesEndSection = ({ template }: SeriesEndSectionProps) => {
  const { t } = useTranslation('transactions');
  const { control } = useFormContext<TransactionFormValues>();
  const endDate = useWatch({ control, name: 'endDate' });
  const savedEndDate = getSeriesEndDay(template);
  const isChanged = endDate !== savedEndDate;
  const isInThePast = !!endDate && dayjs(endDate).isBefore(dayjs(), 'day');

  if (template.continuedFrom) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('seriesEnd.continues', {
          month: dayjs(template.continuedFrom.slice(0, 10)).format('MM/YYYY'),
        })}
      </Typography>
    );
  }

  return (
    <Column spacing={0.5}>
      <EndDateField savedEndDate={savedEndDate} />
      {isChanged && (
        <FormHelperText error={isInThePast}>
          {t(isInThePast ? 'seriesEnd.removes' : 'seriesEnd.hint')}
        </FormHelperText>
      )}
    </Column>
  );
};

export default SeriesEndSection;

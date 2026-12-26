import { TextInput } from '@oreydelman/myui/inputs';
import dayjs from 'dayjs';

import CurrencyText from '@/components/shared/ui/CurrencyText';

import ReviewApplyCheckbox from './ReviewApplyCheckbox';
import ReviewCategorySelect from './ReviewCategorySelect';
import ReviewTable from './ReviewTable';
import { ReviewViewProps } from './reviewTypes';

const ReviewTableView = ({ fields, categories, transactionById }: ReviewViewProps) => (
  <ReviewTable
    rows={fields.flatMap((field, index) => {
      const transaction = transactionById.get(field.txId);

      if (!transaction) {
        return [];
      }

      return {
        id: field.id,
        cells: {
          date: dayjs(transaction.date).format('DD/MM/YYYY'),
          name: <TextInput name={`items.${index}.name`} required hiddenLabel size="small" />,
          amount: <CurrencyText value={-transaction.amount} hasColor fontWeight={700} />,
          category: (
            <ReviewCategorySelect name={`items.${index}.categoryId`} categories={categories} />
          ),
          applyToFuture: <ReviewApplyCheckbox name={`items.${index}.applyToFuture`} />,
        },
      };
    })}
  />
);

export default ReviewTableView;

import { TextInput } from '@oreydelman/myui/inputs';
import dayjs from 'dayjs';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { CategoryDto } from '@/types/Category';
import { ReviewTransactionDto } from '@/types/Transaction';

import ReviewApplyToggle from './ReviewApplyToggle';
import ReviewCardLayout from './ReviewCardLayout';
import ReviewCategorySelect from './ReviewCategorySelect';

interface ReviewCardProps {
  index: number;
  transaction: ReviewTransactionDto;
  categories: CategoryDto[];
}

const ReviewCard = ({ index, transaction, categories }: ReviewCardProps) => (
  <ReviewCardLayout
    date={dayjs(transaction.date).format('DD/MM/YYYY')}
    nameField={<TextInput name={`items.${index}.name`} required hiddenLabel size="small" />}
    amount={<CurrencyText value={-transaction.amount} hasColor fontWeight={700} />}
    categoryField={
      <ReviewCategorySelect name={`items.${index}.categoryId`} categories={categories} />
    }
    applyField={<ReviewApplyToggle name={`items.${index}.applyToFuture`} />}
  />
);

export default ReviewCard;

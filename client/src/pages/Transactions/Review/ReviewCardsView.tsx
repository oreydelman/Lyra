import { Column } from '@oreydelman/myui/layout';

import ReviewCard from './ReviewCard';
import { ReviewViewProps } from './reviewTypes';

const ReviewCardsView = ({ fields, categories, transactionById }: ReviewViewProps) => (
  <Column spacing={1.5}>
    {fields.map((field, index) => {
      const transaction = transactionById.get(field.txId);

      if (!transaction) {
        return null;
      }

      return (
        <ReviewCard
          key={field.id}
          index={index}
          transaction={transaction}
          categories={categories}
        />
      );
    })}
  </Column>
);

export default ReviewCardsView;

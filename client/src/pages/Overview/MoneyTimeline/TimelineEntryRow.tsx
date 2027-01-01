import { ViewAllLink } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/constants/Routes';
import { getBreakdownLinkStyle } from '@/pages/Overview/MoneyTimeline/styles';
import TimelineBillBreakdown from '@/pages/Overview/MoneyTimeline/TimelineBillBreakdown';
import { TimelineRowState } from '@/pages/Overview/MoneyTimeline/TimelineEntryButton';
import TimelineEstimateRow from '@/pages/Overview/MoneyTimeline/TimelineEstimateRow';
import TimelineTransactionRow from '@/pages/Overview/MoneyTimeline/TimelineTransactionRow';
import UnspentCategories from '@/pages/Overview/MoneyTimeline/UnspentCategories';
import { CashTimelineEntryDto, TimelineCardDto } from '@/types/CashTimeline';
import { TransactionDto } from '@/types/Transaction';
import { getPaymentMethodDisplayName } from '@/utils/entities/paymentMethod';

interface TimelineEntryRowProps extends TimelineRowState {
  entry: CashTimelineEntryDto;
  openTransaction: (transaction: TransactionDto) => void;
}

const TimelineEntryRow = ({ entry, openTransaction, ...rowState }: TimelineEntryRowProps) => {
  const { t } = useTranslation('overview');
  const { t: tPaymentMethods } = useTranslation('paymentMethods');

  const getCardName = (card: TimelineCardDto) =>
    [
      getPaymentMethodDisplayName(card, tPaymentMethods),
      card.lastFourDigits && `•${card.lastFourDigits}`,
    ]
      .filter(Boolean)
      .join(' ');

  if (entry.kind === 'transaction') {
    return (
      <TimelineTransactionRow {...rowState} entry={entry} openTransaction={openTransaction} />
    );
  }

  if (entry.kind === 'cardBill') {
    return (
      <TimelineEstimateRow {...rowState} entry={entry} title={getCardName(entry.card)}>
        <TimelineBillBreakdown bill={entry} />
      </TimelineEstimateRow>
    );
  }

  return (
    <TimelineEstimateRow {...rowState} entry={entry} title={t('timeline.bill.leftInBudgets')}>
      <UnspentCategories categories={entry.unspentBudget.categories} />
      <ViewAllLink
        to={ROUTES.BUDGETS_URL}
        label={t('timeline.bill.seeBudgets')}
        sx={getBreakdownLinkStyle()}
      />
    </TimelineEstimateRow>
  );
};

export default TimelineEntryRow;

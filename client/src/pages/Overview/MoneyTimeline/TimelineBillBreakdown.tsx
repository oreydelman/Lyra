import { ViewAllLink } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import BreakdownLine from '@/pages/Overview/MoneyTimeline/BreakdownLine';
import { getBreakdownLinkStyle } from '@/pages/Overview/MoneyTimeline/styles';
import UnspentCategories from '@/pages/Overview/MoneyTimeline/UnspentCategories';
import { TimelineCardBillDto } from '@/types/CashTimeline';
import { buildCardPurchasesUrl } from '@/utils/navigation/transactionsDrilldown';

const TimelineBillBreakdown = ({ bill }: { bill: TimelineCardBillDto }) => {
  const { t } = useTranslation('overview');
  const { purchases, recurring, unspentBudget, card, budgetMonth } = bill;

  return (
    <>
      {purchases.count > 0 && (
        <BreakdownLine
          label={`${t('timeline.bill.alreadyBought')} · ${t('calendar.purchases', { count: purchases.count })}`}
          amount={-purchases.amount}
        />
      )}
      {recurring.count > 0 && (
        <BreakdownLine label={t('timeline.bill.recurring')} amount={-recurring.amount} />
      )}
      {unspentBudget.amount > 0 && (
        <>
          <BreakdownLine label={t('timeline.bill.leftInBudgets')} amount={unspentBudget.amount} />
          <UnspentCategories categories={unspentBudget.categories} />
        </>
      )}
      {purchases.count + recurring.count > 0 && (
        <ViewAllLink
          to={buildCardPurchasesUrl(card.id, budgetMonth)}
          label={t('timeline.bill.seePurchases')}
          sx={getBreakdownLinkStyle()}
        />
      )}
    </>
  );
};

export default TimelineBillBreakdown;

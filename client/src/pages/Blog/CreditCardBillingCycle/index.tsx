import BillingDateCalculator from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator';
import BalanceBars from '@/pages/Blog/CreditCardBillingCycle/visuals/BalanceBars';
import CompanyRows from '@/pages/Blog/CreditCardBillingCycle/visuals/CompanyRows';
import SalaryRule from '@/pages/Blog/CreditCardBillingCycle/visuals/SalaryRule';
import TimelineGroup from '@/pages/Blog/CreditCardBillingCycle/visuals/TimelineGroup';
import BlogArticle from '@/pages/Blog/shared/BlogArticle';

const SECTION_EMBEDS = {
  calculator: <BillingDateCalculator />,
  choose: <TimelineGroup contentKey="choose" />,
  dates: <CompanyRows contentKey="companies" />,
  switch: <TimelineGroup contentKey="switch" />,
  abroad: <CompanyRows contentKey="abroad" />,
  when: <TimelineGroup contentKey="cycle" />,
  example: <BalanceBars />,
};

const CreditCardBillingCycle = () => (
  <BlogArticle
    namespace="blogCreditCardBillingCycle"
    route="BLOG_CREDIT_CARD_BILLING_CYCLE_URL"
    readingMinutes={3}
    publishedDate="2026-11-24"
    modifiedDate="2026-12-24"
    introEmbed={<SalaryRule />}
    sectionEmbeds={SECTION_EMBEDS}
    sectionSpacing={6}
  />
);

export default CreditCardBillingCycle;

import BillingDateCalculator from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator';
import BlogArticle from '@/pages/Blog/shared/BlogArticle';

const SECTION_EMBEDS = { calculator: <BillingDateCalculator /> };

const CreditCardBillingCycle = () => (
  <BlogArticle
    namespace="blogCreditCardBillingCycle"
    route="BLOG_CREDIT_CARD_BILLING_CYCLE_URL"
    readingMinutes={7}
    publishedDate="2026-11-24"
    modifiedDate="2026-12-24"
    sectionEmbeds={SECTION_EMBEDS}
  />
);

export default CreditCardBillingCycle;

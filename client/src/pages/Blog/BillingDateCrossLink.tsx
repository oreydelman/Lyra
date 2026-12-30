import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import ArticleLink from '@/pages/Blog/shared/ArticleLink';

const BillingDateCrossLink = () => {
  const { t } = useTranslation('blog');

  return (
    <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
      {t('billingDateCrossLink.before')}
      <ArticleLink
        route="BLOG_CREDIT_CARD_BILLING_CYCLE_URL"
        label={t('billingDateCrossLink.anchor')}
      />
      {t('billingDateCrossLink.after')}
    </Typography>
  );
};

export default BillingDateCrossLink;

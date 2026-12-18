import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import ArticleLink from '@/pages/Blog/shared/ArticleLink';
import CtaButton from '@/pages/Home/HeroSection/HeroContent/CtaButton';
import { bodyTextSx } from '@/pages/PublicCalculators/styles';

const SignupCta = () => {
  const { t } = useTranslation('publicCalculators');
  const { t: tBlog } = useTranslation('blog');

  return (
    <Column component="section" alignItems="center" spacing={2} sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="body1" sx={{ ...bodyTextSx, textAlign: 'center' }}>
        {t('common.ctaLine')}
      </Typography>
      <CtaButton labelKey="ctaBottom" />
      <Typography variant="body2" sx={{ ...bodyTextSx, textAlign: 'center' }}>
        {tBlog('furtherReading')}{' '}
        <ArticleLink
          route="BLOG_CREDIT_CARD_BILLING_CYCLE_URL"
          label={tBlog('articles.creditCardBillingCycle.title')}
        />{' '}
        ·{' '}
        <ArticleLink
          route="BLOG_FREE_EXPENSE_APPS_URL"
          label={tBlog('articles.freeExpenseApps.title')}
        />
      </Typography>
    </Column>
  );
};

export default SignupCta;

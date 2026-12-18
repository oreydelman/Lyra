import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import { alpha, Box, Divider, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

import JsonLd from '@/components/seo/JsonLd';
import PageSeo from '@/components/seo/PageSeo';
import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import ScrollableColumn from '@/components/shared/layout/containers/ScrollableColumn';
import Footer from '@/components/shared/layout/Footer';
import { ROUTES } from '@/constants/Routes';
import LandingNavbar from '@/pages/Home/LandingNavbar';

const CANONICAL_URL = 'https://lyra-il.com/blog';

interface Article {
  titleKey: string;
  descKey: string;
  readMinutes: number;
  updatedDate: string;
  href: string;
  heroImage?: string;
  heroAltKey?: string;
}

interface BlogSection {
  key: string;
  articles: Article[];
}

const SECTIONS: BlogSection[] = [
  {
    key: 'choose',
    articles: [
      {
        titleKey: 'articles.freeExpenseApps.title',
        descKey: 'articles.freeExpenseApps.description',
        readMinutes: 9,
        updatedDate: '18 בדצמבר 2026',
        href: ROUTES.BLOG_FREE_EXPENSE_APPS_URL,
        heroImage: '/free-expense-apps-hero.webp',
        heroAltKey: 'articles.freeExpenseApps.heroAlt',
      },
      {
        titleKey: 'articles.riseupReview.title',
        descKey: 'articles.riseupReview.description',
        readMinutes: 3,
        updatedDate: '18 בדצמבר 2026',
        href: ROUTES.BLOG_RISEUP_REVIEW_URL,
        heroImage: '/blog-riseup-review-hero.webp',
      },
    ],
  },
  {
    key: 'understand',
    articles: [
      {
        titleKey: 'articles.creditCardBillingCycle.title',
        descKey: 'articles.creditCardBillingCycle.description',
        readMinutes: 8,
        updatedDate: '18 בדצמבר 2026',
        href: ROUTES.BLOG_CREDIT_CARD_BILLING_CYCLE_URL,
        heroImage: '/credit-card-billing-cycle-hero.webp',
        heroAltKey: 'articles.creditCardBillingCycle.heroAlt',
      },
      {
        titleKey: 'articles.cashflowGuide.title',
        descKey: 'articles.cashflowGuide.description',
        readMinutes: 5,
        updatedDate: '1 ביוני 2026',
        href: ROUTES.BLOG_CASHFLOW_GUIDE_URL,
        heroImage: '/blog-cashflow-hero.webp',
      },
    ],
  },
  {
    key: 'couples',
    articles: [
      {
        titleKey: 'articles.couplesMoney.title',
        descKey: 'articles.couplesMoney.description',
        readMinutes: 8,
        updatedDate: '18 בדצמבר 2026',
        href: ROUTES.BLOG_COUPLES_MONEY_URL,
        heroImage: '/couples-money-hero.webp',
        heroAltKey: 'articles.couplesMoney.heroAlt',
      },
    ],
  },
];

const CALCULATORS = [
  {
    titleKey: 'calculators.netSalary.title',
    descKey: 'calculators.netSalary.description',
    href: ROUTES.CALCULATORS_NET_SALARY_URL,
  },
  {
    titleKey: 'calculators.compoundInterest.title',
    descKey: 'calculators.compoundInterest.description',
    href: ROUTES.CALCULATORS_COMPOUND_INTEREST_URL,
  },
];

const BlogIndex = () => {
  const { t, i18n } = useTranslation('blog');
  const theme = useTheme();
  const allArticles = SECTIONS.flatMap(section => section.articles);

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: t('seo.title'),
    description: t('seo.description'),
    url: CANONICAL_URL,
    inLanguage: i18n.language,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: allArticles.map((article, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: t(article.titleKey),
        url: `https://lyra-il.com${article.href}`,
      })),
    },
  };

  const cardSx = {
    flex: 1,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: '16px',
    overflow: 'hidden',
    textDecoration: 'none',
    transition: 'border-color 0.2s, background-color 0.2s, transform 0.2s',
    '&:hover': {
      borderColor: alpha('#a78bfa', 0.45),
      backgroundColor: alpha('#a78bfa', 0.04),
      transform: 'translateY(-2px)',
    },
  } as const;

  return (
    <>
      <PageSeo
        title={t('seo.title')}
        description={t('seo.description')}
        canonical={CANONICAL_URL}
        ogType="website"
      />
      <JsonLd id="blog-collection-jsonld" schema={collectionSchema} />
      <LandingNavbar />
      <ScrollableColumn
        component="main"
        alignItems="center"
        sx={{ px: { xs: 2, sm: 3, md: 4 }, py: { xs: 4, md: 6 }, flex: 1 }}
      >
        <Column spacing={5} sx={{ width: '100%', maxWidth: 820 }}>
          <Column spacing={0.75}>
            <Typography
              component="h1"
              variant="h3"
              sx={{
                fontWeight: 800,
                color: 'text.primary',
                letterSpacing: 'normal',
                fontSize: { xs: '1.7rem', sm: '2.4rem', md: '3rem' },
              }}
            >
              {t('heading')}
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
              {t('subtitle')}
            </Typography>
          </Column>

          {SECTIONS.map(section => (
            <Column key={section.key} component="section" spacing={2}>
              <Column spacing={0.5}>
                <Typography component="h2" variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {t(`sections.${section.key}.title`)}
                </Typography>
                <Typography sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {t(`sections.${section.key}.description`)}
                </Typography>
              </Column>
              <Column component="ul" spacing={2} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                {section.articles.map(article => (
                  <Box key={article.href} component="li" sx={{ display: 'flex' }}>
                    <Box component="a" href={article.href} sx={cardSx}>
                      {article.heroImage && (
                        <Box
                          component="img"
                          src={article.heroImage}
                          alt={article.heroAltKey ? t(article.heroAltKey) : ''}
                          loading="lazy"
                          sx={{
                            width: { xs: 96, sm: 120 },
                            alignSelf: 'stretch',
                            objectFit: 'cover',
                            display: 'block',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <Column spacing={1} sx={{ p: { xs: 2, sm: 2.5 }, flex: 1 }}>
                        <Typography
                          component="h3"
                          sx={{ fontSize: '1.1rem', fontWeight: 800, color: 'text.primary', lineHeight: 1.4 }}
                        >
                          {t(article.titleKey)}
                        </Typography>
                        <Typography sx={{ fontSize: '0.9rem', color: 'text.secondary', lineHeight: 1.7 }}>
                          {t(article.descKey)}
                        </Typography>
                        <Row alignItems="center" spacing={0.75} sx={{ color: 'text.disabled', mt: 0.5 }}>
                          <AccessTimeRoundedIcon sx={{ fontSize: '0.9rem' }} />
                          <Typography sx={{ fontSize: '0.8rem', color: 'inherit' }}>
                            {t('readingTime', { minutes: article.readMinutes })}
                          </Typography>
                          <Typography sx={{ fontSize: '0.8rem', color: 'inherit' }}>·</Typography>
                          <Typography sx={{ fontSize: '0.8rem', color: 'inherit' }}>
                            {t('updated')} {article.updatedDate}
                          </Typography>
                        </Row>
                      </Column>
                    </Box>
                  </Box>
                ))}
              </Column>
            </Column>
          ))}

          <Column component="section" spacing={2}>
            <Column spacing={0.5}>
              <Typography component="h2" variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
                {t('sections.calculators.title')}
              </Typography>
              <Typography sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                {t('sections.calculators.description')}
              </Typography>
            </Column>
            <Column component="ul" spacing={2} sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {CALCULATORS.map(calculator => (
                <Box key={calculator.href} component="li" sx={{ display: 'flex' }}>
                  <Box component="a" href={calculator.href} sx={cardSx}>
                    <Column spacing={1} sx={{ p: { xs: 2, sm: 2.5 }, flex: 1 }}>
                      <Typography
                        component="h3"
                        sx={{ fontSize: '1.1rem', fontWeight: 800, color: 'text.primary', lineHeight: 1.4 }}
                      >
                        {t(calculator.titleKey)}
                      </Typography>
                      <Typography sx={{ fontSize: '0.9rem', color: 'text.secondary', lineHeight: 1.7 }}>
                        {t(calculator.descKey)}
                      </Typography>
                    </Column>
                  </Box>
                </Box>
              ))}
            </Column>
          </Column>
        </Column>

        <Divider sx={{ mt: 'auto', width: '100%', maxWidth: 900 }} />
        <Footer />
      </ScrollableColumn>
    </>
  );
};

export default BlogIndex;

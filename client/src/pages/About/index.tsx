import { alpha, Box, Divider, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

import JsonLd from '@/components/seo/JsonLd';
import PageSeo from '@/components/seo/PageSeo';
import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import ScrollableColumn from '@/components/shared/layout/containers/ScrollableColumn';
import Footer from '@/components/shared/layout/Footer';
import CtaButton from '@/pages/Home/HeroSection/HeroContent/CtaButton';
import LandingNavbar from '@/pages/Home/LandingNavbar';

const CANONICAL_URL = 'https://lyra-il.com/about';

interface AboutSection {
  title: string;
  body: string;
}

interface AboutGuide {
  label: string;
  href: string;
}

const AboutPage = () => {
  const { t, i18n } = useTranslation('about');
  const theme = useTheme();
  const facts = t('facts', { returnObjects: true }) as unknown as string[];
  const sections = t('sections', { returnObjects: true }) as unknown as AboutSection[];
  const guides = t('guides', { returnObjects: true }) as unknown as AboutGuide[];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: t('seo.title'),
    description: t('seo.description'),
    url: CANONICAL_URL,
    inLanguage: i18n.language,
    mainEntity: {
      '@type': 'SoftwareApplication',
      name: 'Lyra',
      alternateName: 'לירה',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      url: 'https://lyra-il.com/',
      description: t('seo.description'),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' },
    },
  };

  return (
    <>
      <PageSeo
        title={t('seo.title')}
        description={t('seo.description')}
        canonical={CANONICAL_URL}
        ogType="website"
      />
      <JsonLd id="about-jsonld" schema={schema} />
      <LandingNavbar />
      <ScrollableColumn
        component="main"
        alignItems="center"
        sx={{ px: { xs: 2, sm: 3, md: 4 }, py: { xs: 4, md: 6 }, flex: 1 }}
      >
        <Column spacing={4} sx={{ width: '100%', maxWidth: 820 }}>
          <Column
            spacing={2}
            sx={{
              p: { xs: 3, md: 4 },
              borderRadius: '24px',
              border: `1px solid ${alpha('#a78bfa', 0.28)}`,
              backgroundColor: alpha('#a78bfa', 0.06),
            }}
          >
            <Typography sx={{ color: '#a78bfa', fontWeight: 800 }}>{t('eyebrow')}</Typography>
            <Typography
              component="h1"
              variant="h3"
              sx={{
                fontWeight: 800,
                color: 'text.primary',
                letterSpacing: 'normal',
                fontSize: { xs: '1.8rem', sm: '2.4rem', md: '3rem' },
                lineHeight: 1.2,
              }}
            >
              {t('title')}
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
              {t('subtitle')}
            </Typography>
            <Row spacing={1} flexWrap="wrap" sx={{ rowGap: 1 }}>
              {facts.map(fact => (
                <Box
                  key={fact}
                  sx={{
                    px: 1.5,
                    py: 0.75,
                    borderRadius: '999px',
                    border: `1px solid ${theme.palette.divider}`,
                    backgroundColor: theme.palette.background.paper,
                    color: 'text.primary',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                  }}
                >
                  {fact}
                </Box>
              ))}
            </Row>
          </Column>

          <Column spacing={2}>
            {sections.map(section => (
              <Column
                key={section.title}
                component="section"
                spacing={1}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  borderRadius: '16px',
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor: theme.palette.background.paper,
                }}
              >
                <Typography component="h2" variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {section.title}
                </Typography>
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
                  {section.body}
                </Typography>
              </Column>
            ))}
          </Column>

          <Column spacing={2}>
            <Typography component="h2" variant="h5" sx={{ fontWeight: 800, color: 'text.primary' }}>
              {t('guidesTitle')}
            </Typography>
            <Row spacing={1} flexWrap="wrap" sx={{ rowGap: 1 }}>
              {guides.map(guide => (
                <Typography
                  key={guide.href}
                  component="a"
                  href={guide.href}
                  sx={{
                    px: 1.5,
                    py: 1,
                    borderRadius: '999px',
                    border: `1px solid ${alpha('#a78bfa', 0.35)}`,
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: 700,
                    '&:hover': { backgroundColor: alpha('#a78bfa', 0.08) },
                  }}
                >
                  {guide.label}
                </Typography>
              ))}
            </Row>
          </Column>

          <Column alignItems="center" spacing={2} sx={{ py: 2 }}>
            <CtaButton labelKey="ctaBottom" />
            <Typography
              component="a"
              href="mailto:support@lyra-il.com"
              sx={{ color: 'text.secondary', textDecoration: 'none' }}
            >
              {t('contact')}
            </Typography>
          </Column>
        </Column>

        <Divider sx={{ mt: 'auto', width: '100%', maxWidth: 900 }} />
        <Footer />
      </ScrollableColumn>
    </>
  );
};

export default AboutPage;

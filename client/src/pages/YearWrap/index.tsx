import type { ReadyWrap } from '@lyra/shared';
import { Button, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import SampleNote from '@/components/features/yearWrap/sample/SampleNote';
import WrapPlayer from '@/components/features/yearWrap/WrapPlayer';
import JsonLd from '@/components/seo/JsonLd';
import PageSeo from '@/components/seo/PageSeo';
import { ROUTES } from '@/constants/Routes';
import { SITE_URL } from '@/constants/Site';
import Breadcrumbs from '@/pages/PublicCalculators/Breadcrumbs';
import { buildCalculatorSchemas, FaqItem } from '@/pages/PublicCalculators/buildCalculatorSchemas';
import CalculatorFaq from '@/pages/PublicCalculators/CalculatorFaq';
import PublicCalculatorShell from '@/pages/PublicCalculators/PublicCalculatorShell';
import { bodyTextSx, getH1Style } from '@/pages/PublicCalculators/styles';
import ExampleButtons from '@/pages/YearWrap/ExampleButtons';
import HowToGetFile from '@/pages/YearWrap/HowToGetFile';
import { getHeroStyle, getHeroTextStyle } from '@/pages/YearWrap/styles';
import WrapFromFile from '@/pages/YearWrap/WrapFromFile';
import WrapSignup from '@/pages/YearWrap/WrapSignup';
import { useAuth } from '@/providers/AuthProvider';

const PATH = ROUTES.YEAR_WRAP_URL;
// Israeli card files are in shekels, whatever currency the visitor's own account shows.
const FILE_CURRENCY = 'ILS';

interface PlayedWrap {
  wrap: ReadyWrap;
  isExample: boolean;
}

const YearWrapPage = () => {
  const { t, i18n } = useTranslation('yearWrap');
  const { user } = useAuth();
  const [played, setPlayed] = useState<PlayedWrap | null>(null);

  const title = t('page.h1');
  const description = t('page.seo.description');
  const faqItems = t('page.faq', { returnObjects: true }) as FaqItem[];
  const breadcrumbs = [
    { label: 'Lyra', path: ROUTES.HOME_URL },
    { label: t('page.breadcrumb'), path: PATH },
  ];
  const schemas = buildCalculatorSchemas({
    path: PATH,
    name: title,
    description,
    language: i18n.language,
    breadcrumbs,
    faqItems,
  });

  return (
    <>
      <PageSeo
        title={t('page.seo.title')}
        description={description}
        canonical={`${SITE_URL}${PATH}`}
        ogType="website"
      />
      <JsonLd id="year-wrap-webpage-jsonld" schema={schemas.webPage} />
      <JsonLd id="year-wrap-breadcrumb-jsonld" schema={schemas.breadcrumbList} />
      <JsonLd id="year-wrap-faq-jsonld" schema={schemas.faqPage} />
      <PublicCalculatorShell>
        <Breadcrumbs items={breadcrumbs} />
        <Row component="section" sx={getHeroStyle()}>
          <Column spacing={3} sx={getHeroTextStyle()}>
            <Typography component="h1" variant="h3" sx={getH1Style()}>
              {title}
            </Typography>
            <Typography sx={bodyTextSx}>{t('page.intro')}</Typography>
            <WrapFromFile openWrap={wrap => setPlayed({ wrap, isExample: false })} />
            <ExampleButtons openExample={wrap => setPlayed({ wrap, isExample: true })} />
          </Column>
          <SampleNote />
        </Row>
        <HowToGetFile />
        <CalculatorFaq items={faqItems} />
        {!user && <WrapSignup />}
      </PublicCalculatorShell>
      {played && (
        <WrapPlayer
          wrap={played.wrap}
          isExample={played.isExample}
          isOpen
          close={() => setPlayed(null)}
          currency={FILE_CURRENCY}
          summaryFooter={
            !user && (
              <Button component="a" href={ROUTES.LOGIN_URL} sx={{ color: 'inherit' }}>
                {t('summary.signup')}
              </Button>
            )
          }
        />
      )}
    </>
  );
};

export default YearWrapPage;

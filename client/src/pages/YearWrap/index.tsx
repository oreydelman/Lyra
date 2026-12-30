import type { PublicWrapStep, ReadyWrap, YearWrapStep } from '@lyra/shared';
import { Button } from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ReportWrapStep } from '@/components/features/yearWrap/player/useReportOnce';
import WrapPlayer from '@/components/features/yearWrap/WrapPlayer';
import JsonLd from '@/components/seo/JsonLd';
import PageSeo from '@/components/seo/PageSeo';
import { ROUTES } from '@/constants/Routes';
import { SITE_URL } from '@/constants/Site';
import { usePublicWrapCounter } from '@/hooks/analytics/usePublicWrapCounter';
import { useSignupHref } from '@/hooks/analytics/useSignupHref';
import Breadcrumbs from '@/pages/PublicCalculators/Breadcrumbs';
import { buildCalculatorSchemas, FaqItem } from '@/pages/PublicCalculators/buildCalculatorSchemas';
import CalculatorFaq from '@/pages/PublicCalculators/CalculatorFaq';
import PublicCalculatorShell from '@/pages/PublicCalculators/PublicCalculatorShell';
import HowToGetFile from '@/pages/YearWrap/HowToGetFile';
import UploadHero from '@/pages/YearWrap/UploadHero';
import WrapSignup from '@/pages/YearWrap/WrapSignup';
import { useAuth } from '@/providers/AuthProvider';

const PATH = ROUTES.YEAR_WRAP_URL;
// Israeli card files are in shekels, whatever currency the visitor's own account shows.
const FILE_CURRENCY = 'ILS';

const PUBLIC_STEP_OF: Record<YearWrapStep, PublicWrapStep> = {
  opened: 'wrap_opened',
  finished: 'wrap_finished',
  picture_taken: 'picture_taken',
};

interface PlayedWrap {
  wrap: ReadyWrap;
  isExample: boolean;
}

const YearWrapPage = () => {
  const { t, i18n } = useTranslation('yearWrap');
  const { user } = useAuth();
  const buildSignupHref = useSignupHref();
  const [played, setPlayed] = useState<PlayedWrap | null>(null);
  const countStep = usePublicWrapCounter();

  useEffect(() => {
    countStep(user ? 'page_viewed_user' : 'page_viewed_guest');
    // One count per visit: signing out here, or accepting the consent banner, is not a new one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openOwnWrap = (wrap: ReadyWrap) => {
    setPlayed({ wrap, isExample: false });
    countStep('wrap_opened');
  };

  const openExample = (wrap: ReadyWrap) => {
    setPlayed({ wrap, isExample: true });
    countStep('example_opened');
  };

  const countOwnWrapStep: ReportWrapStep = step => countStep(PUBLIC_STEP_OF[step]);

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
        <UploadHero
          isCovered={played !== null}
          openWrap={openOwnWrap}
          openExample={openExample}
          countStep={countStep}
        />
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
          reportStep={played.isExample ? undefined : countOwnWrapStep}
          summaryFooter={
            !user && (
              <Button
                component="a"
                href={buildSignupHref(ROUTES.LOGIN_URL)}
                sx={{ color: 'inherit' }}
              >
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

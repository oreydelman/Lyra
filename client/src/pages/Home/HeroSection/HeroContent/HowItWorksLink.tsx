import { Link } from '@mui/material';
import { type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { getHowItWorksLinkStyle } from '@/pages/Home/HeroSection/styles';

const HOW_IT_WORKS_ID = 'how-it-works';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The href stays for no-JS visitors; with JS the jump becomes a smooth scroll.
const scrollToHowItWorks = (event: MouseEvent<HTMLAnchorElement>) => {
  const section = document.getElementById(HOW_IT_WORKS_ID);

  if (!section) {
    return;
  }

  event.preventDefault();
  section.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

const HowItWorksLink = () => {
  const { t } = useTranslation('home');

  return (
    <Link
      href={`#${HOW_IT_WORKS_ID}`}
      underline="always"
      onClick={scrollToHowItWorks}
      sx={getHowItWorksLinkStyle}
    >
      {t('landing.hero.ctaSecondary')}
    </Link>
  );
};

export default HowItWorksLink;

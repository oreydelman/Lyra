import { getWrapSeason } from '@lyra/shared';
import { ScrollableColumn } from '@oreydelman/myui/layout';

import Footer from '@/components/shared/layout/Footer';
import AiConnectSection from '@/pages/Home/AiConnectSection';
import BottomCtaSection from '@/pages/Home/BottomCtaSection';
import ComparisonSection from '@/pages/Home/ComparisonSection';
import DashboardClaritySection from '@/pages/Home/DashboardClaritySection';
import FaqSection from '@/pages/Home/FaqSection';
import HeroSection from '@/pages/Home/HeroSection';
import HowItWorksSection from '@/pages/Home/HowItWorksSection';
import LandingNavbar from '@/pages/Home/LandingNavbar';
import TestimonialsSection from '@/pages/Home/TestimonialsSection';
import YearWrapSection from '@/pages/Home/YearWrapSection';
import { getIsraelToday } from '@/utils/israelToday';

const HomePage = () => {
  // Around the new year it is what people come for. The rest of the year it is one more free tool.
  const isWrapSeason = getWrapSeason(getIsraelToday()).isOpen;

  return (
    <>
      <LandingNavbar />
      <ScrollableColumn component={'main'} sx={{ pb: 4, pr: 0 }}>
        <HeroSection />
        {isWrapSeason && <YearWrapSection />}
        <DashboardClaritySection />
        <HowItWorksSection />
        <AiConnectSection />
        {!isWrapSeason && <YearWrapSection />}
        <ComparisonSection />
        <FaqSection />
        <TestimonialsSection />
        <BottomCtaSection />
        <Footer />
      </ScrollableColumn>
    </>
  );
};

export default HomePage;

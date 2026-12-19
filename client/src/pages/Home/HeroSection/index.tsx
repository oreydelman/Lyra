import { Column, Row } from '@oreydelman/myui/layout';
import { useRef } from 'react';

import HeroContent from '@/pages/Home/HeroSection/HeroContent';
import HeroPhone from '@/pages/Home/HeroSection/HeroPhone';
import { getHeroLayoutStyle, getHeroSectionStyle } from '@/pages/Home/HeroSection/styles';

const HeroSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  return (
    <Column ref={sectionRef} component="section" sx={getHeroSectionStyle}>
      <Row sx={getHeroLayoutStyle}>
        <HeroContent />
        <HeroPhone sectionRef={sectionRef} />
      </Row>
    </Column>
  );
};

export default HeroSection;

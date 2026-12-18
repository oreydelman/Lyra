import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

import Column from '@/components/shared/layout/containers/Column';
import { useIsMobile } from '@/hooks/common/useIsMobile';
import DesktopGrid from '@/pages/Home/TestimonialsSection/DesktopGrid';
import Header from '@/pages/Home/TestimonialsSection/Header';
import MobileMarquee from '@/pages/Home/TestimonialsSection/MobileMarquee';

const TestimonialsSection = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-80px 0px' });
  const isMobile = useIsMobile();

  return (
    <Column
      component="section"
      ref={sectionRef}
      spacing={0}
      sx={{ px: { xs: 2, md: 8 }, py: { xs: 8, md: 12 }, position: 'relative' }}
    >
      <Header isInView={isInView} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
        style={{ width: '100%' }}
      >
        {isMobile ? <MobileMarquee /> : <DesktopGrid />}
      </motion.div>
    </Column>
  );
};

export default TestimonialsSection;

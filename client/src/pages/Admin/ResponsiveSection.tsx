import { ReactNode } from 'react';

import AdminSectionCard from './AdminSectionCard';
import CollapsibleSection from './CollapsibleSection';
import { useIsAdminDesktop } from './useIsAdminDesktop';

interface ResponsiveSectionProps {
  title: string;
  isInitiallyOpen?: boolean;
  children: ReactNode;
}

const ResponsiveSection = ({ title, isInitiallyOpen, children }: ResponsiveSectionProps) => {
  const isDesktop = useIsAdminDesktop();

  if (isDesktop) {
    return <AdminSectionCard title={title}>{children}</AdminSectionCard>;
  }

  return (
    <CollapsibleSection title={title} isInitiallyOpen={isInitiallyOpen}>
      {children}
    </CollapsibleSection>
  );
};

export default ResponsiveSection;

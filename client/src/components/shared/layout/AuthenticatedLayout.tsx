import { AppLayout, BrandLogo } from '@oreydelman/myui/shell';

import lyraIcon from '@/assets/lyraIcon.webp';
import { PRIMARY_ACTION_TOUR_ID } from '@/components/features/tour/tourTargets';
import BackgroundSaveProvider from '@/components/features/transactions/BackgroundSaveProvider';
import NavBarControls from '@/components/shared/layout/NavBar/NavBarControls';
import SidebarFooter from '@/components/shared/layout/sidebar/SidebarFooter';
import WorkspaceSwitcher from '@/components/shared/layout/sidebar/WorkspaceSwitcher';
import { ROUTES } from '@/constants/Routes';
import { useAppNavigation } from '@/hooks/common/useAppNavigation';
import { BillApprovalProvider } from '@/providers/BillApprovalProvider';
import { YearWrapProvider } from '@/providers/YearWrapProvider';

const sidebar = {
  brand: {
    logo: <BrandLogo icon={lyraIcon} name="Lyra" />,
    collapsedLogo: <BrandLogo icon={lyraIcon} name="Lyra" iconSize={40} showWordmark={false} />,
    homeRoute: ROUTES.OVERVIEW_URL,
  },
  headerContent: <WorkspaceSwitcher />,
  footer: <SidebarFooter />,
  storageKey: 'lyra_sidebar_collapsed_sections',
};

const createButtonProps = { 'data-tour': PRIMARY_ACTION_TOUR_ID };

const AuthenticatedLayout = () => {
  const navigation = useAppNavigation();

  return (
    <BillApprovalProvider>
      <YearWrapProvider>
        <BackgroundSaveProvider>
          {/* The theme toggle stays Lyra's until the theme itself comes from MyUI. */}
          <AppLayout
            navigation={navigation}
            sidebar={sidebar}
            navBarEnd={<NavBarControls />}
            showThemeToggle={false}
            createButtonProps={createButtonProps}
          />
        </BackgroundSaveProvider>
      </YearWrapProvider>
    </BillApprovalProvider>
  );
};

export default AuthenticatedLayout;

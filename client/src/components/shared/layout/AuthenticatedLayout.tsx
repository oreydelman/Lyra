import { AppLayout, BrandLogo } from '@oreydelman/myui/shell';

import lyraIcon from '@/assets/lyraIcon.webp';
import ConsentBanner from '@/components/features/consent/ConsentBanner';
import FeedbackDialog from '@/components/features/feedback/FeedbackDialog';
import MonthlyReportDialog from '@/components/features/monthlyReport/MonthlyReportDialog';
import PremiumGiftScreen from '@/components/features/premium/PremiumGiftScreen';
import { FeatureTourProvider } from '@/components/features/tour/FeatureTourProvider';
import { PRIMARY_ACTION_TOUR_ID } from '@/components/features/tour/tourTargets';
import NavBarControls from '@/components/shared/layout/NavBar/NavBarControls';
import SidebarFooter from '@/components/shared/layout/sidebar/SidebarFooter';
import WorkspaceSwitcher from '@/components/shared/layout/sidebar/WorkspaceSwitcher';
import { ROUTES } from '@/constants/Routes';
import { usePwaInstallTracking } from '@/hooks/analytics/usePwaInstallTracking';
import { useAppNavigation } from '@/hooks/common/useAppNavigation';
import { useFeedbackPopup } from '@/hooks/feedback/useFeedbackPopup';
import { useMonthlyReportPopup } from '@/hooks/monthlyReport/useMonthlyReportPopup';
import { usePremiumGift } from '@/hooks/premium/usePremiumGift';
import { BillApprovalProvider } from '@/providers/BillApprovalProvider';
import { SettingsDialogProvider } from '@/providers/SettingsDialogProvider';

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
  const { isOpen: isSurveyOpen, closeSurvey } = useFeedbackPopup();
  const { isOpen: isReportOpen, closeReport, eligibleData } = useMonthlyReportPopup();
  const premiumGift = usePremiumGift();
  usePwaInstallTracking();

  return (
    <>
      <SettingsDialogProvider>
        <FeatureTourProvider>
          <BillApprovalProvider>
            {/* The theme toggle stays Lyra's until the theme itself comes from MyUI. */}
            <AppLayout
              navigation={navigation}
              sidebar={sidebar}
              navBarEnd={<NavBarControls />}
              showThemeToggle={false}
              createButtonProps={createButtonProps}
            />
          </BillApprovalProvider>
        </FeatureTourProvider>
      </SettingsDialogProvider>
      <ConsentBanner />
      {premiumGift.isOpen && <PremiumGiftScreen complete={premiumGift.complete} />}
      {!premiumGift.isOpen && isSurveyOpen && (
        <FeedbackDialog isOpen={isSurveyOpen} closeDialog={closeSurvey} variant="popup" />
      )}
      {!premiumGift.isOpen && isReportOpen && eligibleData && (
        <MonthlyReportDialog
          isOpen={isReportOpen}
          closeDialog={closeReport}
          month={eligibleData.month}
          summary={eligibleData.summary}
        />
      )}
    </>
  );
};

export default AuthenticatedLayout;

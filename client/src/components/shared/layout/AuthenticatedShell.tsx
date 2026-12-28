import { Outlet } from 'react-router-dom';

import ConsentBanner from '@/components/features/consent/ConsentBanner';
import FeedbackDialog from '@/components/features/feedback/FeedbackDialog';
import MonthlyReportDialog from '@/components/features/monthlyReport/MonthlyReportDialog';
import PremiumGiftScreen from '@/components/features/premium/PremiumGiftScreen';
import { FeatureTourProvider } from '@/components/features/tour/FeatureTourProvider';
import { usePwaInstallTracking } from '@/hooks/analytics/usePwaInstallTracking';
import { useFeedbackPopup } from '@/hooks/feedback/useFeedbackPopup';
import { useMonthlyReportPopup } from '@/hooks/monthlyReport/useMonthlyReportPopup';
import { usePremiumGift } from '@/hooks/premium/usePremiumGift';
import { SettingsDialogProvider } from '@/providers/SettingsDialogProvider';

// Everything a signed-in screen needs, whether or not it shows the app frame.
const AuthenticatedShell = () => {
  const { isOpen: isSurveyOpen, closeSurvey } = useFeedbackPopup();
  const { isOpen: isReportOpen, closeReport, eligibleData } = useMonthlyReportPopup();
  const premiumGift = usePremiumGift();
  usePwaInstallTracking();

  return (
    <>
      <SettingsDialogProvider>
        <FeatureTourProvider>
          <Outlet />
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

export default AuthenticatedShell;

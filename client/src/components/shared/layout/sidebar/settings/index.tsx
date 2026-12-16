import FeedbackOutlinedIcon from '@mui/icons-material/FeedbackOutlined';
import { Divider } from '@mui/material';
import { SidebarFooterButton, useSidebar } from '@oreydelman/myui/shell';
import { useTranslation } from 'react-i18next';

import FeedbackDialog from '@/components/features/feedback/FeedbackDialog';
import Column from '@/components/shared/layout/containers/Column';
import ThemeToggle from '@/components/shared/layout/sidebar/settings/ThemeToggle';
import UserMenu from '@/components/shared/layout/sidebar/settings/UserMenu';
import LanguageSelect from '@/components/shared/ui/LanguageSelect';
import { useOpen } from '@/hooks/common/useOpen';
import LegalLinks from '@/pages/Login/LegalLinks';

const Settings = () => {
  const { t } = useTranslation('common');
  const [isFeedbackDialogOpen, openFeedbackDialog, closeFeedbackDialog] = useOpen();
  const { expanded } = useSidebar();

  if (!expanded) {
    return (
      <>
        <Column padding={1} alignItems="center" spacing={1} paddingBottom={2}>
          <ThemeToggle />
          <LanguageSelect menuDirection="up" />
          <UserMenu />
        </Column>
        {isFeedbackDialogOpen && (
          <FeedbackDialog isOpen={isFeedbackDialogOpen} closeDialog={closeFeedbackDialog} />
        )}
      </>
    );
  }

  return (
    <>
      <Column paddingTop={1} justifyContent={'flex-end'}>
        <SidebarFooterButton
          icon={FeedbackOutlinedIcon}
          label={t('feedback.title')}
          onClick={openFeedbackDialog}
        />
        <Divider sx={{ mt: '4px' }} />
        <Column padding={2} spacing={2}>
          <UserMenu />
          <LegalLinks />
        </Column>
      </Column>
      {isFeedbackDialogOpen && (
        <FeedbackDialog isOpen={isFeedbackDialogOpen} closeDialog={closeFeedbackDialog} />
      )}
    </>
  );
};

export default Settings;

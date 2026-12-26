import SetPasswordForm from '@/components/features/users/SettingsModal/SetPasswordForm';
import { usePasswordTitle } from '@/components/features/users/SettingsModal/usePasswordTitle';
import SettingsPageFrame from '@/pages/Settings/SettingsPageFrame';

const PasswordPage = ({ goBack }: { goBack: () => void }) => {
  const title = usePasswordTitle();

  return (
    <SettingsPageFrame title={title} goBack={goBack}>
      <SetPasswordForm onSaved={goBack} isFullPage />
    </SettingsPageFrame>
  );
};

export default PasswordPage;

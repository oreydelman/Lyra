import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import BackButton from '@/components/features/users/SettingsModal/BackButton';
import GeneralSettings from '@/components/features/users/SettingsModal/GeneralSettings';
import SetPasswordForm from '@/components/features/users/SettingsModal/SetPasswordForm';
import { usePasswordTitle } from '@/components/features/users/SettingsModal/usePasswordTitle';

interface DesktopGeneralSectionProps {
  isPasswordOpen: boolean;
  setIsPasswordOpen: (isPasswordOpen: boolean) => void;
}

const DesktopGeneralSection = ({
  isPasswordOpen,
  setIsPasswordOpen,
}: DesktopGeneralSectionProps) => {
  const passwordTitle = usePasswordTitle();

  if (!isPasswordOpen) {
    return <GeneralSettings openPassword={() => setIsPasswordOpen(true)} />;
  }

  const closePassword = () => setIsPasswordOpen(false);

  return (
    <Column spacing={2}>
      <Row spacing={1} alignItems="center">
        <BackButton goBack={closePassword} />
        <Typography variant="subtitle1" component="h3" fontWeight={700}>
          {passwordTitle}
        </Typography>
      </Row>
      <SetPasswordForm onSaved={closePassword} />
    </Column>
  );
};

export default DesktopGeneralSection;

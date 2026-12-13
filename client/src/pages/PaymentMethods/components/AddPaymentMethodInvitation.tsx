import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

interface AddPaymentMethodInvitationProps {
  hasAnyMethod: boolean;
  openCreateDialog: () => void;
}

const AddPaymentMethodInvitation = ({
  hasAnyMethod,
  openCreateDialog,
}: AddPaymentMethodInvitationProps) => {
  const { t } = useTranslation('paymentMethods');

  return (
    <EmptyState
      align="start"
      title={t(hasAnyMethod ? 'invitation.title' : 'invitation.emptyTitle')}
      description={t(hasAnyMethod ? 'invitation.description' : 'invitation.emptyDescription')}
      action={{ label: t('actions.create'), onClick: openCreateDialog }}
      sx={{ flex: '1 1 260px', alignSelf: 'center' }}
    />
  );
};

export default AddPaymentMethodInvitation;

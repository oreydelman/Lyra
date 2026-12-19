import type { SvgIconComponent } from '@mui/icons-material';
import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

interface AddPaymentMethodInvitationProps {
  /** Given only when there is no method at all, which turns the panel into a centered empty state. */
  icon?: SvgIconComponent;
  openCreateDialog: () => void;
}

const AddPaymentMethodInvitation = ({
  icon,
  openCreateDialog,
}: AddPaymentMethodInvitationProps) => {
  const { t } = useTranslation('paymentMethods');
  const isEmpty = !!icon;

  return (
    <EmptyState
      icon={icon}
      isMuted={isEmpty}
      variant={isEmpty ? 'inline' : 'page'}
      align={isEmpty ? 'center' : 'start'}
      title={t(isEmpty ? 'invitation.emptyTitle' : 'invitation.title')}
      description={t(isEmpty ? 'invitation.emptyDescription' : 'invitation.description')}
      action={{ label: t('actions.create'), onClick: openCreateDialog }}
      // Sits in the two columns beside the lone method, level with its card.
      sx={isEmpty ? undefined : { gridColumn: { md: 'span 2' }, alignSelf: 'end' }}
    />
  );
};

export default AddPaymentMethodInvitation;

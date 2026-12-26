import { AddTile } from '@oreydelman/myui/ui';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ENTITY_SECTION } from '@/components/shared/management/styles';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import { PaymentMethodGroupView } from '@/utils/entities/paymentMethod';

interface PaymentMethodGroupProps {
  group: PaymentMethodGroupView['group'];
  // Left out while loading: then nothing in the group reacts yet.
  openCreateDialog?: () => void;
  children: ReactNode;
}

const PaymentMethodGroup = ({ group, openCreateDialog, children }: PaymentMethodGroupProps) => {
  const { t } = useTranslation('paymentMethods');
  const groupName = group.labelKey.split('.')[1];

  return (
    <SectionLayout
      {...ENTITY_SECTION}
      title={t(group.labelKey)}
      inert={!openCreateDialog}
      sx={{ minWidth: 0 }}
    >
      {children}
      <AddTile
        variant="bar"
        label={t(`addInGroup.${groupName}`)}
        onClick={() => openCreateDialog?.()}
        sx={{ minHeight: 48 }}
      />
    </SectionLayout>
  );
};

export default PaymentMethodGroup;

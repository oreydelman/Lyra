import { Divider } from '@mui/material';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import AccountSelect from '@/components/features/accounts/AccountSelect';
import Column from '@/components/shared/layout/containers/Column';
import { useIsMobile } from '@/hooks/common/useIsMobile';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import CardAssignments from '@/pages/Import/steps/settings/CardAssignments';
import DateRangeFields from '@/pages/Import/steps/settings/DateRangeFields';
import MissingBankTransferNotice from '@/pages/Import/steps/settings/MissingBankTransferNotice';
import SinglePaymentMethodField from '@/pages/Import/steps/settings/SinglePaymentMethodField';
import { useDefaultBankTransfer } from '@/pages/Import/steps/settings/useDefaultBankTransfer';
import { useDuplicateCheck } from '@/pages/Import/steps/settings/useDuplicateCheck';
import { useImportPaymentMethods } from '@/pages/Import/steps/settings/useImportPaymentMethods';
import { useImportSettingsForm } from '@/pages/Import/steps/settings/useImportSettingsForm';
import { SINGLE_CARD_KEY } from '@/pages/Import/types/importWizard';
import { hasMultipleCards } from '@/pages/Import/utils/cardKeys';

const SettingsStep = () => {
  const { t } = useTranslation('transactions');
  const isMobile = useIsMobile();
  const { cards } = useImportWizard();
  const { isLoaded, isBankStatement, isMissingBankTransfer, defaultMethodId, groups } =
    useImportPaymentMethods();
  const { methods, cardKeys } = useImportSettingsForm(defaultMethodId);
  const needsBankTransfer = isMissingBankTransfer && !hasMultipleCards(cards);

  useDuplicateCheck(() => methods.getValues('accountId'));

  const { createBankTransfer, isCreating, hasError, isAutoCreated } = useDefaultBankTransfer({
    isNeeded: isLoaded && needsBankTransfer,
    selectPaymentMethod: id =>
      methods.setValue(`cardAssignments.${SINGLE_CARD_KEY}`, id, { shouldDirty: true }),
  });

  const renderPaymentMethodFields = () => {
    if (hasMultipleCards(cards)) {
      return <CardAssignments cardKeys={cardKeys} groups={groups} />;
    }

    if (needsBankTransfer && hasError) {
      return (
        <MissingBankTransferNotice
          createBankTransfer={createBankTransfer}
          isCreating={isCreating}
        />
      );
    }

    return (
      <SinglePaymentMethodField groups={groups} isAutoCreated={isBankStatement && isAutoCreated} />
    );
  };

  return (
    <FormProvider {...methods}>
      <Column alignItems="center" sx={{ pt: { xs: 3, sm: 6 } }}>
        <Column spacing={3} flex={1} maxWidth={isMobile ? '280px' : '400px'}>
          <AccountSelect name="accountId" label={t('importWizard.settings.account')} />
          {renderPaymentMethodFields()}
          <Divider />
          <DateRangeFields />
        </Column>
      </Column>
    </FormProvider>
  );
};

export default SettingsStep;

import dayjs from 'dayjs';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { useAccounts } from '@/hooks/entities/useAccounts';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import { getCardKeysForForm } from '@/pages/Import/steps/settings/cardKeys';
import { ImportPreview, WizardSettings } from '@/pages/Import/types/importWizard';

export interface SettingsFormValues {
  accountId: string;
  cardAssignments: Record<string, string>;
  dateFrom: string;
  dateTo: string;
}

interface PartialSettingsFormValues extends Partial<Omit<SettingsFormValues, 'cardAssignments'>> {
  cardAssignments?: Record<string, string | undefined>;
}

export const useImportSettingsForm = (defaultPaymentMethodId: string) => {
  const { preview, settings, setSettings, setCanProceed, cards } = useImportWizard();
  const { primaryAccount } = useAccounts();
  const cardKeys = useMemo(() => getCardKeysForForm(cards), [cards]);
  const defaultDates = getDefaultDates(preview);

  const methods = useForm<SettingsFormValues>({
    defaultValues: {
      accountId: settings.accountId || primaryAccount?._id || '',
      cardAssignments: fillEmptyCards(settings.cardAssignments, cardKeys, defaultPaymentMethodId),
      dateFrom: settings.dateFilter?.from ?? defaultDates.from,
      dateTo: settings.dateFilter?.to ?? defaultDates.to,
    },
  });

  const { watch, getValues, setValue } = methods;

  useEffect(() => {
    if (primaryAccount && !getValues('accountId')) {
      setValue('accountId', primaryAccount._id, { shouldDirty: true });
    }
  }, [primaryAccount, getValues, setValue]);

  useEffect(() => {
    const current = getValues('cardAssignments') ?? {};

    if (defaultPaymentMethodId && cardKeys.some(key => !current[key])) {
      setValue(
        'cardAssignments',
        { ...current, ...fillEmptyCards(current, cardKeys, defaultPaymentMethodId) },
        { shouldDirty: true }
      );
    }
  }, [defaultPaymentMethodId, cardKeys, getValues, setValue]);

  useEffect(() => {
    const syncSettings = (values: PartialSettingsFormValues) => {
      const nextSettings = toWizardSettings(values);

      setCanProceed(
        !!nextSettings.accountId && cardKeys.every(key => !!nextSettings.cardAssignments[key])
      );
      setSettings(nextSettings);
    };

    syncSettings(getValues());

    const subscription = watch(values => syncSettings(values));

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardKeys.join('|')]);

  return { methods, cardKeys };
};

const getDefaultDates = (preview: ImportPreview | null) => ({
  from: preview?.dateRange?.from
    ? dayjs(preview.dateRange.from).startOf('month').format('YYYY-MM-DD')
    : '',
  to: preview?.dateRange?.to ? dayjs(preview.dateRange.to).endOf('month').format('YYYY-MM-DD') : '',
});

const fillEmptyCards = (
  assignments: Record<string, string>,
  cardKeys: string[],
  paymentMethodId: string
) => Object.fromEntries(cardKeys.map(key => [key, assignments[key] || paymentMethodId]));

const toWizardSettings = ({
  accountId,
  cardAssignments,
  dateFrom,
  dateTo,
}: PartialSettingsFormValues): WizardSettings => ({
  accountId: accountId ?? '',
  cardAssignments: Object.fromEntries(
    Object.entries(cardAssignments ?? {}).flatMap(([key, value]) =>
      typeof value === 'string' ? [[key, value]] : []
    )
  ),
  dateFilter: dateFrom && dateTo ? { from: dateFrom, to: dateTo } : null,
});

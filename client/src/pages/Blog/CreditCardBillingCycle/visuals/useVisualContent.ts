import { useTranslation } from 'react-i18next';

export const useVisualContent = <TContent>(key: string): TContent => {
  const { t } = useTranslation('blogCreditCardBillingCycle');

  return t(`visuals.${key}`, { returnObjects: true }) as unknown as TContent;
};

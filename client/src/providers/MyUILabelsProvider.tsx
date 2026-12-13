import { MyUIProvider } from '@oreydelman/myui';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface MyUILabelsProviderProps {
  children?: ReactNode;
}

const MyUILabelsProvider = ({ children }: MyUILabelsProviderProps) => {
  const { t } = useTranslation('sidebar');

  return (
    <MyUIProvider
      labels={{ signedInAs: t('settings.signedInAs', { defaultValue: 'Signed in as' }) }}
    >
      {children}
    </MyUIProvider>
  );
};

export default MyUILabelsProvider;

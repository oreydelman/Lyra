import { MyUIProvider } from '@oreydelman/myui';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface MyUILabelsProviderProps {
  children?: ReactNode;
}

const MyUILabelsProvider = ({ children }: MyUILabelsProviderProps) => {
  const { t } = useTranslation(['sidebar', 'common', 'login']);

  return (
    <MyUIProvider
      labels={{
        signedInAs: t('settings.signedInAs', { defaultValue: 'Signed in as' }),
        mainNavigation: t('a11y.mainNavigation'),
        openMenu: t('a11y.openMenu'),
        closeMenu: t('a11y.closeMenu'),
        collapseSidebar: t('a11y.collapseSidebar'),
        help: t('a11y.moreInfo'),
        expandSidebar: t('a11y.expandSidebar'),
        create: t('common:buttons.create'),
        loading: t('common:loading'),
        errorTitle: t('common:errorBoundary.title'),
        errorDescription: t('common:errorBoundary.subtitle'),
        reload: t('common:errorBoundary.reload'),
        // Shared schemas emit translation keys; auth keys live in the login namespace.
        fieldError: (message: string) =>
          message.startsWith('auth.') ? t(message, { ns: 'login' }) : message,
      }}
    >
      {children}
    </MyUIProvider>
  );
};

export default MyUILabelsProvider;

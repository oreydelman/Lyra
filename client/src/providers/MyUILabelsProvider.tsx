import { MyUIProvider } from '@oreydelman/myui';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface MyUILabelsProviderProps {
  children?: ReactNode;
}

const MyUILabelsProvider = ({ children }: MyUILabelsProviderProps) => {
  const { t } = useTranslation(['sidebar', 'common', 'reconcile', 'login', 'a11y']);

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
        increase: t('a11y.increase'),
        decrease: t('a11y.decrease'),
        toggleTheme: t('a11y:toggleTheme'),
        edit: t('a11y:edit'),
        quickActions: t('a11y:quickActions'),
        previousDay: t('a11y:previousDay'),
        nextDay: t('a11y:nextDay'),
        previousMonth: t('a11y:previousMonth'),
        nextMonth: t('a11y:nextMonth'),
        previousYear: t('a11y:previousYear'),
        nextYear: t('a11y:nextYear'),
        openCalendar: t('a11y:openCalendar'),
        more: t('a11y:moreActions'),
        create: t('common:buttons.create'),
        update: t('common:buttons.update'),
        cancel: t('common:buttons.cancel'),
        delete: t('common:buttons.delete'),
        close: t('common:buttons.close'),
        swipeToDelete: t('common:buttons.delete'),
        required: field => t('common:validation.required', { field }),
        minValue: (field, value) => t('common:validation.min', { field, value }),
        maxValue: (field, value) => t('common:validation.max', { field, value }),
        minLength: (field, value) => t('common:validation.min', { field, value }),
        maxLength: (field, value) => t('common:validation.max', { field, value }),
        // Shared schemas emit translation keys; auth keys live in the login namespace.
        fieldError: (message, field) =>
          t(message, { field, ns: message.startsWith('auth.') ? 'login' : 'common' }),
        loading: t('common:loading'),
        errorTitle: t('common:errorBoundary.title'),
        errorDescription: t('common:errorBoundary.subtitle'),
        reload: t('common:errorBoundary.reload'),
        retry: t('reconcile:ui.retry'),
        loadError: t('reconcile:ui.loadError'),
        chooseFiles: t('reconcile:upload.chooseFiles'),
        dropFiles: t('reconcile:upload.dropFiles'),
        dropFilesActive: t('reconcile:upload.dropFilesActive'),
      }}
    >
      {children}
    </MyUIProvider>
  );
};

export default MyUILabelsProvider;

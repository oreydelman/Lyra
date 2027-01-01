import { useTranslation } from 'react-i18next';

export const usePickerNames = () => {
  const { t } = useTranslation('a11y');

  const getColorName = (color: string) =>
    t(`colors.${color.replace('#', '').toLowerCase()}`, { defaultValue: t('customColor') });

  const getIconName = (icon: string) => t(`icons.${icon}`, { defaultValue: icon });

  return { getColorName, getIconName };
};

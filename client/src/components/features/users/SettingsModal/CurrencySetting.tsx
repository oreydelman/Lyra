import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { IconFrame } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { useUpdateDisplayCurrency } from '@/components/features/users/SettingsModal/hooks/useUpdateDisplayCurrency';
import PickerRow from '@/components/features/users/SettingsModal/PickerRow';
import { CURRENCIES } from '@/constants/currencies';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useAuth } from '@/providers/AuthProvider';

const CurrencySetting = () => {
  const { t } = useTranslation('user');
  const { user } = useAuth();
  const updateCurrency = useUpdateDisplayCurrency();
  const isSmallScreen = useIsSmallScreen();

  return (
    <PickerRow
      name="currency"
      icon={<IconFrame icon={PaymentsOutlinedIcon} />}
      label={t('settingsModal.currency')}
      helper={t(`settingsModal.${isSmallScreen ? 'currencyHelperShort' : 'currencyHelper'}`)}
      options={CURRENCIES}
      selectedValue={user?.displayCurrency ?? 'ILS'}
      selectValue={displayCurrency => updateCurrency.mutate({ displayCurrency })}
    />
  );
};

export default CurrencySetting;

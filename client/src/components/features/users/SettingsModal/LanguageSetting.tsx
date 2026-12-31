import LanguageIcon from '@mui/icons-material/Language';
import { IconFrame } from '@oreydelman/myui/ui';
import ReactCountryFlag from 'react-country-flag';
import { useTranslation } from 'react-i18next';

import PickerRow from '@/components/features/users/SettingsModal/PickerRow';
import { LANGUAGES } from '@/constants/languages';

const languageOptions = LANGUAGES.map(language => ({
  value: language.code,
  label: language.label,
  adornment: <ReactCountryFlag countryCode={language.flag} svg alt="" style={{ fontSize: '1.25em' }} />,
}));

const LanguageSetting = () => {
  const { t, i18n } = useTranslation('user');
  const selectedCode = LANGUAGES.find(({ code }) => code === i18n.language)?.code ?? 'he';

  return (
    <PickerRow
      name="language"
      icon={<IconFrame icon={LanguageIcon} />}
      label={t('settingsModal.language')}
      options={languageOptions}
      selectedValue={selectedCode}
      selectValue={code => void i18n.changeLanguage(code)}
    />
  );
};

export default LanguageSetting;

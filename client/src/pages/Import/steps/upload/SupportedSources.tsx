import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import IconText from '@/components/shared/ui/IconText';

const SupportedSources = () => {
  const { t } = useTranslation('transactions');

  return (
    <Column spacing={0.5} alignItems="center">
      <IconText icon={<CreditCardOutlinedIcon fontSize="small" />} variant="body2">
        {t('importWizard.upload.sources.cards')}
      </IconText>
      <IconText icon={<AccountBalanceOutlinedIcon fontSize="small" />} variant="body2">
        {t('importWizard.upload.sources.banks')}
      </IconText>
    </Column>
  );
};

export default SupportedSources;

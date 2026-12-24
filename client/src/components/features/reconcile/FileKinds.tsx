import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import IconText from '@/components/shared/ui/IconText';

// One zone takes both kinds, so it names both before anyone picks a file.
const FileKinds = () => {
  const { t } = useTranslation('reconcile');

  return (
    <Row spacing={2} flexWrap="wrap" justifyContent="center" useFlexGap>
      <IconText icon={<CreditCardOutlinedIcon fontSize="small" />} variant="body2">
        {t('upload.kinds.card')}
      </IconText>
      <IconText
        icon={<AccountBalanceOutlinedIcon fontSize="small" />}
        variant="body2"
        color="text.secondary"
      >
        {t('upload.kinds.bank')}
      </IconText>
    </Row>
  );
};

export default FileKinds;

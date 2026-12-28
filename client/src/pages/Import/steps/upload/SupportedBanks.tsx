import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Link, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import IconText from '@/components/shared/ui/IconText';

const SupportedBanks = () => {
  const { t } = useTranslation('transactions');
  const [isOtherBankOpen, setIsOtherBankOpen] = useState(false);

  return (
    <Column spacing={1.5} alignItems="center" textAlign="center" color="text.secondary">
      <Row justifyContent="center" alignItems="baseline" flexWrap="wrap" useFlexGap spacing={1.5}>
        <Typography variant="body2">{t('importWizard.upload.banks')}</Typography>
        <Link
          component="button"
          type="button"
          variant="body2"
          fontWeight={600}
          aria-expanded={isOtherBankOpen}
          onClick={() => setIsOtherBankOpen(isOpen => !isOpen)}
        >
          {t('importWizard.upload.otherBankLink')}
        </Link>
      </Row>
      {isOtherBankOpen && (
        <Typography variant="body2" color="text.primary">
          {t('importWizard.upload.otherBankText')}
        </Typography>
      )}
      <IconText icon={<LockOutlinedIcon fontSize="small" />} variant="body2">
        {t('importWizard.upload.dropzonePrivacy')}
      </IconText>
    </Column>
  );
};

export default SupportedBanks;

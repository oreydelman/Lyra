import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { Alert, Button, Divider, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import CopyableValue from '@/components/features/users/SettingsModal/CopyableValue';
import { SUPPORT_EMAIL } from '@/constants/Support';
import { buildSupportMailto } from '@/pages/Import/utils/buildSupportMailto';
import { ImportProblem, isFileProblem } from '@/pages/Import/utils/importProblem';

interface ImportProblemAlertProps {
  problem: ImportProblem;
  onClose?: () => void;
}

const ImportProblemAlert = ({ problem, onClose }: ImportProblemAlertProps) => {
  const { t } = useTranslation('transactions');
  const alertRef = useRef<HTMLDivElement>(null);

  const title = t(`importWizard.problem.${problem}.title`);
  const supportKey = `importWizard.support.${isFileProblem(problem) ? 'file' : 'general'}`;
  const mailto = buildSupportMailto({
    email: SUPPORT_EMAIL,
    subject: t('importWizard.support.subject'),
    body: t(`${supportKey}.body`, { problem: title }),
  });

  // The person has just used the picker or the footer button, so on a phone the message
  // can open outside the visible part of the step.
  useEffect(() => {
    alertRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [problem]);

  return (
    <Alert
      ref={alertRef}
      severity={problem === 'saveUnconfirmed' ? 'warning' : 'error'}
      onClose={onClose}
      sx={{
        width: '100%',
        borderRadius: 3,
        textAlign: 'start',
        '& .MuiAlert-message': { flex: 1, minWidth: 0 },
      }}
    >
      <Column spacing={1.5}>
        <Column spacing={0.5}>
          <Typography fontWeight={600}>{title}</Typography>
          <Typography variant="body2">{t(`importWizard.problem.${problem}.tip`)}</Typography>
        </Column>
        <Divider />
        <Column spacing={0.5}>
          <Typography variant="body2" fontWeight={600}>
            {t('importWizard.support.title')}
          </Typography>
          <Typography variant="body2">{t(`${supportKey}.text`)}</Typography>
        </Column>
        <Button
          variant="outlined"
          color="inherit"
          startIcon={<EmailOutlinedIcon />}
          href={mailto}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('importWizard.support.writeEmail')}
        </Button>
        <CopyableValue label={t('importWizard.support.addressLabel')} value={SUPPORT_EMAIL} />
      </Column>
    </Alert>
  );
};

export default ImportProblemAlert;

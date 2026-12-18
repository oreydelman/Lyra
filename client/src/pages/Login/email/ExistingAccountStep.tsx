import CheckIcon from '@mui/icons-material/Check';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { Avatar, Button, Chip, Paper, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { linkSignupPassword } from '@/api/passwordAuth';
import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import GoogleGlyph from '@/components/features/auth/GoogleGlyph';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';

import AuthFlowLayout from './AuthFlowLayout';
import PrimaryActionButton from './PrimaryActionButton';
import { getPrimaryActionStyle } from './styles';
import { EmailFlowActions } from './types';

// Screen 08: shown only after the code proved the inbox, so naming the existing account leaks nothing.
const ExistingAccountStep = ({ state, update, goTo, finishSignIn }: EmailFlowActions) => {
  const { t } = useTranslation('login');
  const [error, setError] = useState<AuthErrorInfo | null>(null);
  const hasGoogle = state.existingAccount?.hasGoogle !== false;

  const link = useMutation({
    mutationFn: (attachPassword: boolean) =>
      linkSignupPassword({ email: state.email, code: state.code, attachPassword }),
    onSuccess: result => {
      if (result.status === 'signed_in') {
        finishSignIn(result);
        return;
      }

      update({ password: '', code: '' });
      goTo('signin');
    },
    onError: err => setError(readAuthError(err)),
  });

  const choose = (attachPassword: boolean) => {
    setError(null);
    link.mutate(attachPassword);
  };

  return (
    <AuthFlowLayout
      title={t('existing.title')}
      subtitle={hasGoogle ? t('existing.subtitleGoogle') : t('existing.subtitlePassword')}
      onBack={() => goTo('signup')}
      header={
        <>
          <Chip
            icon={<CheckIcon />}
            label={t('existing.verified')}
            color="success"
            variant="outlined"
            sx={{ alignSelf: 'center' }}
          />
          {hasGoogle && (
            <Avatar sx={{ width: 64, height: 64, bgcolor: 'common.white', alignSelf: 'center' }}>
              <GoogleGlyph />
            </Avatar>
          )}
        </>
      }
      footer={
        <>
          <PrimaryActionButton
            onClick={() => choose(true)}
            isPending={link.isPending && link.variables === true}
            disabled={link.isPending}
          >
            {t('existing.yes')}
          </PrimaryActionButton>
          <Button
            variant="outlined"
            fullWidth
            onClick={() => choose(false)}
            disabled={link.isPending}
            sx={getPrimaryActionStyle}
          >
            {t('existing.no')}
          </Button>
        </>
      }
    >
      <Typography fontWeight={700} textAlign="center" dir="ltr">
        {state.email}
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
        <Row spacing={1.5} alignItems="flex-start">
          <ShieldOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="body2">{t('existing.note')}</Typography>
        </Row>
      </Paper>
      <AuthErrorAlert error={error} />
    </AuthFlowLayout>
  );
};

export default ExistingAccountStep;

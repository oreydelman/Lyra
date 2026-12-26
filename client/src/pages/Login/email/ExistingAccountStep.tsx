import CheckIcon from '@mui/icons-material/Check';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { Avatar, Button, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { linkSignupPassword } from '@/api/passwordAuth';
import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import GoogleGlyph from '@/components/features/auth/GoogleGlyph';
import IconText from '@/components/shared/ui/IconText';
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
        <Row spacing={1.5} useFlexGap alignItems="center">
          {hasGoogle && (
            <Avatar variant="rounded" sx={{ width: 44, height: 44, bgcolor: 'common.white' }}>
              <GoogleGlyph />
            </Avatar>
          )}
          <IconText
            icon={<CheckIcon fontSize="small" />}
            variant="body2"
            sx={{ color: 'success.main' }}
          >
            {t('existing.verified')}
          </IconText>
        </Row>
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
      <Typography fontWeight={700} dir="ltr" sx={{ alignSelf: 'flex-start' }}>
        {state.email}
      </Typography>
      <IconText
        icon={<ShieldOutlinedIcon color="primary" fontSize="small" />}
        variant="body2"
        sx={{ color: 'text.secondary' }}
      >
        {t('existing.note')}
      </IconText>
      <AuthErrorAlert error={error} />
    </AuthFlowLayout>
  );
};

export default ExistingAccountStep;

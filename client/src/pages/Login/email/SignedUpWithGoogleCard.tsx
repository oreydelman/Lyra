import { Link, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import GoogleGlyph from '@/components/features/auth/GoogleGlyph';

// Google's button can't be pressed from code, so this leads back to the screen that shows it.
const SignedUpWithGoogleCard = ({ onSignInWithGoogle }: { onSignInWithGoogle: () => void }) => {
  const { t } = useTranslation('login');

  return (
    <Row
      spacing={1.5}
      alignItems="center"
      justifyContent="center"
      sx={{ border: 1, borderColor: 'divider', borderRadius: 3, py: 1.75, px: 2 }}
    >
      <GoogleGlyph size={20} />
      <Typography variant="body2" color="text.secondary">
        {t('signin.googlePrompt')}{' '}
        <Link
          component="button"
          type="button"
          onClick={onSignInWithGoogle}
          sx={{ verticalAlign: 'baseline', fontWeight: 700 }}
        >
          {t('signin.googleAction')}
        </Link>
      </Typography>
    </Row>
  );
};

export default SignedUpWithGoogleCard;

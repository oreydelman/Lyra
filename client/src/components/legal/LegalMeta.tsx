import { Link, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';


interface LegalMetaProps extends PropsWithChildren {
  email: string;
}

const LegalMeta = ({ email, children }: LegalMetaProps) => {
  const { t } = useTranslation('common');

  return (
    <Column spacing={2}>
      <Column spacing={1}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
          {t('legal.contactTitle')}
        </Typography>
        {children}
        <Row spacing={1}>
          <Typography fontWeight={600}>{t('legal.contactEmailLabel')}:</Typography>
          <Link href={`mailto:${email}`} sx={{ color: 'primary.main' }}>
            {email}
          </Link>
        </Row>
      </Column>
    </Column>
  );
};

export default LegalMeta;

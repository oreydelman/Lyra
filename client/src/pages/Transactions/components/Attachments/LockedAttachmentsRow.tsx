import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Link, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';


interface LockedAttachmentsRowProps {
  contactUs: () => void;
}

const LockedAttachmentsRow = ({ contactUs }: LockedAttachmentsRowProps) => {
  const { t } = useTranslation('transactions');

  return (
    <Row alignItems="flex-start" spacing={0.75}>
      <LockOutlinedIcon fontSize="small" sx={{ color: 'text.secondary', mt: 0.1 }} />
      <Typography variant="body2" color="text.secondary">
        {t('attachments.locked.line')}{' '}
        <Link
          component="button"
          type="button"
          variant="body2"
          underline="always"
          onClick={contactUs}
          sx={{ verticalAlign: 'baseline', cursor: 'pointer' }}
        >
          {t('attachments.locked.contactLink')}
        </Link>
      </Typography>
    </Row>
  );
};

export default LockedAttachmentsRow;

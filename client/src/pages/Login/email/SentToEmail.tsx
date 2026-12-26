import { Link, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

interface SentToEmailProps {
  lead: string;
  email: string;
  changeLabel?: string;
  onChangeEmail?: () => void;
}

const SentToEmail = ({ lead, email, changeLabel, onChangeEmail }: SentToEmailProps) => (
  <Column component="span" spacing={0.5}>
    <span>{lead}</span>
    <Row component="span" flexWrap="wrap" useFlexGap columnGap={1.5} alignItems="baseline">
      <Typography
        component="span"
        fontWeight={700}
        color="text.primary"
        dir="ltr"
        sx={{ overflowWrap: 'anywhere', minWidth: 0 }}
      >
        {email}
      </Typography>
      {onChangeEmail && (
        <Link
          component="button"
          type="button"
          onClick={onChangeEmail}
          sx={{ verticalAlign: 'baseline' }}
        >
          {changeLabel}
        </Link>
      )}
    </Row>
  </Column>
);

export default SentToEmail;

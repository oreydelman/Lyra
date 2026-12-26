import { Link } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import EmailAddress from './EmailAddress';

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
      <EmailAddress email={email} />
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

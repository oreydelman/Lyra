import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

interface FailureCountRowProps {
  label: string;
  people: number;
  events?: number;
  isPath?: boolean;
}

const FailureCountRow = ({ label, people, events, isPath = false }: FailureCountRowProps) => {
  const { t } = useTranslation('admin');

  return (
    <Row alignItems="baseline" justifyContent="space-between" spacing={2}>
      <Typography
        dir={isPath ? 'ltr' : undefined}
        sx={{ fontSize: 13, color: 'text.secondary', minWidth: 0, overflowWrap: 'anywhere' }}
      >
        {label}
      </Typography>
      <Row alignItems="baseline" spacing={1} sx={{ flexShrink: 0 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
          {t('failures.people', { count: people })}
        </Typography>
        {events !== undefined && (
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
            {t('failures.events', { count: events })}
          </Typography>
        )}
      </Row>
    </Row>
  );
};

export default FailureCountRow;

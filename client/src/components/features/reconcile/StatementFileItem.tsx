import { ReconcileFileRow } from '@lyra/shared';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import CloseIcon from '@mui/icons-material/Close';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { CircularProgress, IconButton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { IconFrame, ListRow } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { formatShortDay } from '@/components/features/reconcile/formatDay';
import { useMoney } from '@/components/features/reconcile/useMoney';
import { StatementFile } from '@/hooks/reconcile/useStatementFiles';

interface StatementFileItemProps {
  file: StatementFile;
  removeFile: () => void;
}

// The same square as IconFrame's default size, so the row doesn't jump when reading ends.
const READING_FRAME = 40;

const dayRangeOf = (rows: ReconcileFileRow[]) => {
  const days = rows.map(row => row.date).sort();

  return { from: days[0], to: days[days.length - 1] };
};

const StatementFileItem = ({ file, removeFile }: StatementFileItemProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();
  const { name, rows, problem, kind } = file;
  const isReading = !rows && !problem;

  const describe = () => {
    if (problem) {
      return t(`upload.${problem}`);
    }

    if (!rows) {
      return t('upload.reading');
    }

    const { from, to } = dayRangeOf(rows);
    const total = rows.reduce((sum, row) => sum + row.amount, 0);

    return t(`upload.preview.${kind ?? 'card'}`, {
      count: rows.length,
      from: formatShortDay(from),
      to: formatShortDay(to),
      total: money(total),
    });
  };

  const icon = () => {
    if (isReading) {
      return (
        <Row
          width={READING_FRAME}
          height={READING_FRAME}
          alignItems="center"
          justifyContent="center"
        >
          <CircularProgress size={22} aria-label={t('upload.reading')} />
        </Row>
      );
    }

    if (problem) {
      return <IconFrame icon={ErrorOutlineIcon} color="error" />;
    }

    return kind === 'bank' ? (
      <IconFrame icon={AccountBalanceOutlinedIcon} color="success" />
    ) : (
      <IconFrame icon={CreditCardOutlinedIcon} color="primary" />
    );
  };

  return (
    <ListRow
      title={name}
      subtitle={describe()}
      icon={icon()}
      endAction={
        <IconButton onClick={removeFile} aria-label={t('upload.remove', { name })}>
          <CloseIcon fontSize="small" />
        </IconButton>
      }
    />
  );
};

export default StatementFileItem;

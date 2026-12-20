import CloseIcon from '@mui/icons-material/Close';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { IconButton } from '@mui/material';
import { IconFrame, ListRow } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { StatementFile } from '@/hooks/reconcile/useStatementFiles';

interface StatementFileItemProps {
  file: StatementFile;
  removeFile: () => void;
}

const StatementFileItem = ({ file, removeFile }: StatementFileItemProps) => {
  const { t } = useTranslation('reconcile');
  const { name, rows, problem } = file;

  const describe = () => {
    if (problem) {
      return t(`upload.${problem}`);
    }

    return rows ? t('upload.recognized', { count: rows.length }) : t('upload.reading');
  };

  return (
    <ListRow
      title={name}
      subtitle={describe()}
      icon={<IconFrame icon={DescriptionOutlinedIcon} color={problem ? 'error' : 'success'} />}
      endAction={
        <IconButton onClick={removeFile} aria-label={t('upload.remove', { name })}>
          <CloseIcon fontSize="small" />
        </IconButton>
      }
    />
  );
};

export default StatementFileItem;

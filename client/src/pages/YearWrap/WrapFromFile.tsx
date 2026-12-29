import type { ReadyWrap } from '@lyra/shared';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Typography } from '@mui/material';
import { useIsMobile } from '@oreydelman/myui/hooks';
import { Column } from '@oreydelman/myui/layout';
import { FileDropZone } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import IconText from '@/components/shared/ui/IconText';
import FileResult from '@/pages/YearWrap/FileResult';
import { useWrapFromFiles } from '@/pages/YearWrap/useWrapFromFiles';
import { STATEMENT_EXTENSIONS } from '@/utils/readStatementFile';

interface WrapFromFileProps {
  openWrap: (wrap: ReadyWrap) => void;
}

const WrapFromFile = ({ openWrap }: WrapFromFileProps) => {
  const { t } = useTranslation('yearWrap');
  const isMobile = useIsMobile();
  const { wrap, problems, isReading, addFiles, clear } = useWrapFromFiles(openWrap);

  return (
    <Column spacing={2}>
      <FileDropZone
        onFiles={addFiles}
        accept={STATEMENT_EXTENSIONS.join(',')}
        isMultiple
        title={isMobile ? t('page.pickTitle') : t('page.dropTitle')}
        hint={t('page.fileHint')}
        buttonLabel={t('page.chooseFiles')}
      />
      <IconText icon={<LockOutlinedIcon fontSize="small" />} variant="body2" color="text.secondary">
        {t('page.privacy')}
      </IconText>
      {isReading ? (
        <Typography role="status">{t('page.reading')}</Typography>
      ) : (
        <FileResult wrap={wrap} problems={problems} openWrap={openWrap} clear={clear} />
      )}
    </Column>
  );
};

export default WrapFromFile;

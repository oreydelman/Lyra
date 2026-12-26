import { FILE_WRAP_MINIMUM, ReadyWrap, Wrap } from '@lyra/shared';
import { Button, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getResultStyle } from '@/pages/YearWrap/styles';
import type { FileProblem } from '@/pages/YearWrap/useWrapFromFiles';

interface FileResultProps {
  wrap: Wrap | null;
  problems: FileProblem[];
  openWrap: (wrap: ReadyWrap) => void;
  clear: () => void;
}

const FileResult = ({ wrap, problems, openWrap, clear }: FileResultProps) => {
  const { t } = useTranslation('yearWrap');

  return (
    <Column spacing={1.5} role="status">
      {problems.map(({ file, problem }) => (
        <Typography key={`${file}-${problem}`} variant="body2" color="error">
          {t(`page.problems.${problem}`, { file })}
        </Typography>
      ))}
      {wrap && (
        <Column spacing={1.5} sx={getResultStyle()}>
          <Typography>
            {wrap.kind === 'ready'
              ? t('page.result.ready', { count: wrap.purchases })
              : t('page.result.notEnough', {
                  count: wrap.purchases,
                  minimum: FILE_WRAP_MINIMUM.purchases,
                })}
          </Typography>
          <Row spacing={1} flexWrap="wrap" useFlexGap>
            {wrap.kind === 'ready' && (
              <Button variant="contained" onClick={() => openWrap(wrap)}>
                {t('page.result.open')}
              </Button>
            )}
            <Button onClick={clear}>{t('page.result.clear')}</Button>
          </Row>
        </Column>
      )}
    </Column>
  );
};

export default FileResult;

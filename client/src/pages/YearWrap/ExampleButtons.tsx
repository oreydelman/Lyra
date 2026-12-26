import type { ReadyWrap } from '@lyra/shared';
import { Button, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { useSampleWrap } from '@/components/features/yearWrap/sample/useSampleWrap';

interface ExampleButtonsProps {
  openExample: (wrap: ReadyWrap) => void;
}

const ExampleButtons = ({ openExample }: ExampleButtonsProps) => {
  const { t } = useTranslation('yearWrap');
  const year = useSampleWrap('year');
  const month = useSampleWrap('month');

  return (
    <Row alignItems="center" flexWrap="wrap" useFlexGap spacing={1}>
      <Typography color="text.secondary">{t('page.noFile')}</Typography>
      <Button variant="outlined" onClick={() => openExample(year)}>
        {t('page.exampleYear')}
      </Button>
      <Button variant="outlined" onClick={() => openExample(month)}>
        {t('page.exampleMonth')}
      </Button>
    </Row>
  );
};

export default ExampleButtons;

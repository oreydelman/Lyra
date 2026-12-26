import type { ReadyWrap } from '@lyra/shared';
import DownloadIcon from '@mui/icons-material/Download';
import IosShareIcon from '@mui/icons-material/IosShare';
import { Box, Button, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import ShareLineToggle from '@/components/features/yearWrap/screens/ShareLineToggle';
import {
  buildShareLines,
  LINES_SHOWN_AT_FIRST,
  ShareLineKind,
} from '@/components/features/yearWrap/share/buildShareLines';
import {
  canShareFile,
  saveFile,
  shareFile,
} from '@/components/features/yearWrap/share/deliverImage';
import { toShareCard } from '@/components/features/yearWrap/share/toShareCard';
import { useShareImage } from '@/components/features/yearWrap/share/useShareImage';
import {
  getFilledButtonStyle,
  getOutlinedButtonStyle,
  getPictureStyle,
} from '@/components/features/yearWrap/styles';
import { useSnackbar } from '@/providers/SnackbarProvider';

interface SummaryContentProps {
  wrap: ReadyWrap;
  ink: NoteInk;
  replay: () => void;
  footer?: ReactNode;
}

const SummaryContent = ({ wrap, ink, replay, footer }: SummaryContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const { alertError } = useSnackbar();
  const [shownKinds, setShownKinds] = useState(LINES_SHOWN_AT_FIRST);
  const lines = useMemo(() => buildShareLines(wrap, t, i18n.language), [wrap, t, i18n.language]);

  const card = useMemo(
    () =>
      toShareCard(
        wrap,
        lines.filter(({ kind }) => shownKinds.includes(kind)),
        t,
        i18n.language
      ),
    [wrap, lines, shownKinds, t, i18n.language]
  );
  const { image, hasFailed } = useShareImage(card);

  const toggleLine = (kind: ShareLineKind) =>
    setShownKinds(current =>
      current.includes(kind) ? current.filter(shown => shown !== kind) : [...current, kind]
    );

  const sharePicture = () => {
    if (image) {
      shareFile(image.file).catch(() => alertError(t('summary.failed')));
    }
  };

  const savePicture = () => {
    if (image) {
      saveFile(image.url, image.file.name);
    }
  };

  const canShare = image !== null && canShareFile(image.file);

  return (
    <Column spacing={2}>
      <Typography variant="h5" component="h2" fontWeight={800}>
        {t('summary.title')}
      </Typography>
      {hasFailed && <Typography>{t('summary.failed')}</Typography>}
      {!hasFailed && !image && <Box sx={getPictureStyle(ink)} />}
      {!hasFailed && image && (
        <Box
          component="img"
          src={image.url}
          alt={t('summary.imageAlt', {
            lines: card.lines.map(({ label, value }) => `${label} ${value}`).join(', '),
          })}
          sx={getPictureStyle(ink)}
        />
      )}
      <Column spacing={1}>
        <Typography variant="body2">{t('summary.chooseLines')}</Typography>
        <Row flexWrap="wrap" useFlexGap spacing={1}>
          {lines.map(({ kind, label }) => (
            <ShareLineToggle
              key={kind}
              label={label}
              isShown={shownKinds.includes(kind)}
              ink={ink}
              toggle={() => toggleLine(kind)}
            />
          ))}
        </Row>
      </Column>
      <Row spacing={1.25}>
        {canShare && (
          <Button
            fullWidth
            size="large"
            startIcon={<IosShareIcon />}
            onClick={sharePicture}
            sx={getFilledButtonStyle(ink)}
          >
            {t('summary.share')}
          </Button>
        )}
        <Button
          fullWidth
          size="large"
          startIcon={<DownloadIcon />}
          disabled={!image}
          onClick={savePicture}
          sx={canShare ? getOutlinedButtonStyle(ink) : getFilledButtonStyle(ink)}
        >
          {t('summary.save')}
        </Button>
      </Row>
      {footer}
      <Button onClick={replay} sx={{ color: 'inherit', alignSelf: 'center' }}>
        {t('summary.replay')}
      </Button>
    </Column>
  );
};

export default SummaryContent;

import type { ReadyWrap } from '@lyra/shared';
import DownloadIcon from '@mui/icons-material/Download';
import IosShareIcon from '@mui/icons-material/IosShare';
import { Box, Button, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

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
import { toSharePicture } from '@/components/features/yearWrap/share/toSharePicture';
import { useShareImage } from '@/components/features/yearWrap/share/useShareImage';
import {
  getLeadStyle,
  getMainButtonStyle,
  getPictureStyle,
  getQuietButtonStyle,
} from '@/components/features/yearWrap/styles';
import MovingBlock from '@/components/features/yearWrap/text/MovingBlock';
import MovingText from '@/components/features/yearWrap/text/MovingText';
import { useSnackbar } from '@/providers/SnackbarProvider';

interface SummaryContentProps {
  wrap: ReadyWrap;
  replay: () => void;
  footer?: ReactNode;
  reportPictureTaken: () => void;
}

const SummaryContent = ({ wrap, replay, footer, reportPictureTaken }: SummaryContentProps) => {
  const { t, i18n } = useTranslation('yearWrap');
  const { alertError } = useSnackbar();
  const [shownKinds, setShownKinds] = useState(LINES_SHOWN_AT_FIRST);
  const lines = useMemo(() => buildShareLines(wrap, t, i18n.language), [wrap, t, i18n.language]);

  const picture = useMemo(
    () =>
      toSharePicture(
        wrap,
        lines.filter(({ kind }) => shownKinds.includes(kind)),
        t,
        i18n.language
      ),
    [wrap, lines, shownKinds, t, i18n.language]
  );
  const { image, hasFailed } = useShareImage(picture);

  const toggleLine = (kind: ShareLineKind) =>
    setShownKinds(current =>
      current.includes(kind) ? current.filter(shown => shown !== kind) : [...current, kind]
    );

  const sharePicture = () => {
    if (image) {
      shareFile(image.file).then(
        isShared => {
          if (isShared) {
            reportPictureTaken();
          }
        },
        () => alertError(t('summary.failed'))
      );
    }
  };

  const savePicture = () => {
    if (image) {
      saveFile(image.url, image.file.name);
      reportPictureTaken();
    }
  };

  const canShare = image !== null && canShareFile(image.file);

  return (
    <Column spacing={2}>
      <Row alignItems="flex-end" spacing={2}>
        <Column spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h2" sx={getLeadStyle()}>
            <MovingText>{t('summary.title')}</MovingText>
          </Typography>
          <MovingBlock spacing={1}>
            <Typography variant="body2">{t('summary.chooseLines')}</Typography>
            <Row flexWrap="wrap" useFlexGap spacing={1}>
              {lines.map(({ kind, label }) => (
                <ShareLineToggle
                  key={kind}
                  label={label}
                  isShown={shownKinds.includes(kind)}
                  toggle={() => toggleLine(kind)}
                />
              ))}
            </Row>
          </MovingBlock>
        </Column>
        {!hasFailed && (
          <MovingBlock>
            {image ? (
              <Box
                component="img"
                src={image.url}
                alt={t('summary.imageAlt', {
                  lines: picture.lines.map(({ label, value }) => `${label} ${value}`).join(', '),
                })}
                sx={getPictureStyle()}
              />
            ) : (
              <Box sx={getPictureStyle()} />
            )}
          </MovingBlock>
        )}
      </Row>
      {hasFailed && <Typography>{t('summary.failed')}</Typography>}
      <MovingBlock>
        <Row spacing={1.25}>
          {canShare && (
            <Button
              fullWidth
              startIcon={<IosShareIcon />}
              onClick={sharePicture}
              sx={getMainButtonStyle()}
            >
              {t('summary.share')}
            </Button>
          )}
          <Button
            fullWidth
            startIcon={<DownloadIcon />}
            disabled={!image}
            onClick={savePicture}
            sx={canShare ? getQuietButtonStyle() : getMainButtonStyle()}
          >
            {t('summary.save')}
          </Button>
        </Row>
      </MovingBlock>
      <MovingBlock>
        <Row justifyContent="center" flexWrap="wrap" useFlexGap spacing={1}>
          {footer}
          <Button onClick={replay} sx={{ color: 'inherit' }}>
            {t('summary.replay')}
          </Button>
        </Row>
      </MovingBlock>
    </Column>
  );
};

export default SummaryContent;

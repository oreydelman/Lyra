import type { PublicWrapStep, ReadyWrap } from '@lyra/shared';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { Button, IconButton, Typography, useMediaQuery } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useInView, useReducedMotion } from 'framer-motion';
import { DragEvent, MouseEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSampleWrap } from '@/components/features/yearWrap/sample/useSampleWrap';
import type { YearScene as Scene } from '@/components/features/yearWrap/scene/createYearScene';
import YearScene from '@/components/features/yearWrap/scene/YearScene';
import SoundButton from '@/components/features/yearWrap/sound/SoundButton';
import { useWrapSound } from '@/components/features/yearWrap/sound/useWrapSound';
import { BESIDE_QUERY } from '@/components/features/yearWrap/styles';
import IconText from '@/components/shared/ui/IconText';
import { bodyTextSx, getH1Style } from '@/pages/PublicCalculators/styles';
import FileResult from '@/pages/YearWrap/FileResult';
import {
  getExampleTagStyle,
  getHeroStyle,
  getHeroToolsStyle,
  getHeroWordsStyle,
  getUploadButtonStyle,
} from '@/pages/YearWrap/styles';
import { useDemoLoop } from '@/pages/YearWrap/useDemoLoop';
import { useWrapFromFiles } from '@/pages/YearWrap/useWrapFromFiles';
import { STATEMENT_EXTENSIONS } from '@/utils/readStatementFile';

interface UploadHeroProps {
  /** While a wrap plays over the page, the example behind it rests. */
  isCovered: boolean;
  openWrap: (wrap: ReadyWrap) => void;
  openExample: (wrap: ReadyWrap) => void;
  countStep: (step: PublicWrapStep) => void;
}

const TOOLS_HEIGHT = 44;
const WORDS_GAP = 16;

// Not MyUI's FileDropZone: here the whole moving picture is the place to tap or drop a file.
const UploadHero = ({ isCovered, openWrap, openExample, countStep }: UploadHeroProps) => {
  const { t } = useTranslation('yearWrap');
  const inputRef = useRef<HTMLInputElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const isStill = useReducedMotion() ?? false;
  const isBeside = useMediaQuery(BESIDE_QUERY);
  const isInView = useInView(heroRef);
  const [scene, setScene] = useState<Scene | null>(null);
  const [isStopped, setIsStopped] = useState(false);
  const [isDraggedOver, setIsDraggedOver] = useState(false);
  const { sound, isOn: isSoundOn, toggle: toggleSound } = useWrapSound(false);
  const { wrap, problems, isReading, addFiles, clear } = useWrapFromFiles(openWrap, countStep);
  const example = useSampleWrap();
  const view = useDemoLoop(scene, isInView && !isStill && !isStopped && !isCovered);

  useEffect(() => {
    const words = wordsRef.current;

    if (!scene || !words) {
      return;
    }

    const watching = new ResizeObserver(() =>
      scene.setRoom({ top: TOOLS_HEIGHT, bottom: words.offsetHeight + WORDS_GAP, isBeside })
    );
    watching.observe(words);

    return () => watching.disconnect();
  }, [scene, isBeside]);

  const chooseFiles = () => inputRef.current?.click();

  const addChosenFiles = (files: FileList | null) => {
    if (files?.length) {
      addFiles([...files]);
    }
  };

  const chooseFilesByTap = ({ target }: MouseEvent) => {
    if (target instanceof Element && !target.closest('button, a, input, [role="status"]')) {
      chooseFiles();
    }
  };

  const allowDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDraggedOver(true);
  };

  const dropFiles = (event: DragEvent) => {
    event.preventDefault();
    setIsDraggedOver(false);
    addChosenFiles(event.dataTransfer.files);
  };

  return (
    <Column
      component="section"
      ref={heroRef}
      sx={getHeroStyle(isDraggedOver)}
      onClick={chooseFilesByTap}
      onDragOver={allowDrop}
      onDragLeave={() => setIsDraggedOver(false)}
      onDrop={dropFiles}
    >
      <YearScene wrap={example} view={view} sound={sound} isInPage setScene={setScene} />
      <Row sx={getHeroToolsStyle()}>
        <Typography variant="body2" sx={getExampleTagStyle()}>
          {t('page.exampleTag')}
        </Typography>
        {scene && <SoundButton isOn={isSoundOn} toggle={toggleSound} />}
        {scene && !isStill && (
          <IconButton
            onClick={() => setIsStopped(current => !current)}
            aria-label={isStopped ? t('page.play') : t('page.pause')}
            sx={{ width: 44, height: 44, color: 'inherit' }}
          >
            {isStopped ? <PlayArrowIcon /> : <PauseIcon />}
          </IconButton>
        )}
      </Row>
      <Column ref={wordsRef} spacing={1.5} sx={getHeroWordsStyle()}>
        <Typography component="h1" sx={[getH1Style(), { lineHeight: 1.2 }].flat()}>
          {t('page.h1')}
        </Typography>
        <Typography sx={bodyTextSx}>{t('page.intro')}</Typography>
        <Button
          variant="contained"
          startIcon={<FileUploadOutlinedIcon />}
          onClick={chooseFiles}
          disabled={isReading}
          sx={getUploadButtonStyle()}
        >
          {isReading ? t('page.reading') : t('page.chooseFile')}
        </Button>
        <input
          ref={inputRef}
          type="file"
          hidden
          multiple
          accept={STATEMENT_EXTENSIONS.join(',')}
          aria-label={t('page.chooseFile')}
          onChange={event => {
            addChosenFiles(event.target.files);
            // Choosing the same file again would otherwise do nothing.
            event.target.value = '';
          }}
        />
        <Button onClick={() => openExample(example)} sx={{ minHeight: 44 }}>
          {t('page.example')}
        </Button>
        <IconText
          icon={<LockOutlinedIcon fontSize="small" />}
          variant="body2"
          color="text.secondary"
        >
          {t('page.privacy')}
        </IconText>
        {(wrap || problems.length > 0) && !isReading && (
          <FileResult wrap={wrap} problems={problems} openWrap={openWrap} clear={clear} />
        )}
      </Column>
    </Column>
  );
};

export default UploadHero;

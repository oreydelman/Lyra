import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Fragment } from 'react';

import { splitText, toPlainText } from '@/components/features/yearWrap/text/splitText';

interface MovingTextProps {
  /** Words between <b> and </b> are the facts, and are printed in gold. */
  children: string;
  by?: 'letter' | 'word';
}

/** Text whose letters or words arrive and leave one after another. Must be inside a StepPane. */
const MovingText = ({ children, by = 'word' }: MovingTextProps) => (
  <>
    <Box component="span" sx={visuallyHidden}>
      {toPlainText(children)}
    </Box>
    <bdi aria-hidden>
      {splitText(children, by).map((word, wordIndex) => (
        <Fragment key={wordIndex}>
          <span data-word>
            {word.map(({ text, isFact }, index) => (
              <span key={index} data-piece={by} data-fact={isFact || undefined}>
                {text}
              </span>
            ))}
          </span>{' '}
        </Fragment>
      ))}
    </bdi>
  </>
);

export default MovingText;

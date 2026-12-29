import { Button, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import type { GuessableScreen } from '@/components/features/yearWrap/steps';
import { getOutlinedButtonStyle } from '@/components/features/yearWrap/styles';

interface QuestionContentProps {
  screen: GuessableScreen;
  ink: NoteInk;
  choose: (answer: string) => void;
}

const QuestionContent = ({ screen, ink, choose }: QuestionContentProps) => {
  const { t } = useTranslation('yearWrap');
  const options = screen.kind === 'count' ? screen.options.map(String) : screen.choices;

  return (
    <Column spacing={3}>
      <Typography variant="h4" component="h2" fontWeight={800}>
        {t(`${screen.kind}.question`)}
      </Typography>
      <Column spacing={1.25}>
        {options.map(option => (
          <Button
            key={option}
            size="large"
            onClick={() => choose(option)}
            sx={getOutlinedButtonStyle(ink)}
          >
            <Typography component="span" dir="auto" fontWeight={700} noWrap>
              {option}
            </Typography>
          </Button>
        ))}
      </Column>
    </Column>
  );
};

export default QuestionContent;

import { Button, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import type { GuessableScreen } from '@/components/features/yearWrap/steps';
import { getQuietButtonStyle } from '@/components/features/yearWrap/styles';
import MovingBlock from '@/components/features/yearWrap/text/MovingBlock';

interface QuestionContentProps {
  screen: GuessableScreen;
  choose: (answer: string) => void;
}

const QuestionContent = ({ screen, choose }: QuestionContentProps) => {
  const { t } = useTranslation('yearWrap');
  const options = screen.kind === 'count' ? screen.options.map(String) : screen.choices;

  return (
    <Column spacing={2.5}>
      <AnswerTitle component="h2">{t(`${screen.kind}.question`)}</AnswerTitle>
      <Column spacing={1.25}>
        {options.map(option => (
          <MovingBlock key={option}>
            <Button onClick={() => choose(option)} sx={getQuietButtonStyle()}>
              <Typography component="span" dir="auto" fontSize="inherit" fontWeight={700} noWrap>
                {option}
              </Typography>
            </Button>
          </MovingBlock>
        ))}
      </Column>
    </Column>
  );
};

export default QuestionContent;

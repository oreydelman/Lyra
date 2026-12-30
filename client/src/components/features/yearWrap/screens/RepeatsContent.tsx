import type { RepeatsScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { Trans, useTranslation } from 'react-i18next';

import AnswerTitle from '@/components/features/yearWrap/screens/AnswerTitle';
import {
  getBodyStyle,
  getRuledLineStyle,
  WRAP_COLORS,
} from '@/components/features/yearWrap/styles';
import MovingBlock from '@/components/features/yearWrap/text/MovingBlock';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface RepeatsContentProps {
  screen: RepeatsScreen;
  currency?: string;
}

const RepeatsContent = ({
  screen: { count, monthlyTotal, largest },
  currency,
}: RepeatsContentProps) => {
  const { t } = useTranslation('yearWrap');

  return (
    <Column spacing={1.5}>
      <AnswerTitle component="h2">{t('repeats.answer', { count })}</AnswerTitle>
      <Column>
        {largest.map(({ name, monthlyAmount }) => (
          <MovingBlock key={name}>
            <Row
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
              sx={getRuledLineStyle()}
            >
              <Typography dir="auto" fontSize="inherit" noWrap>
                {name}
              </Typography>
              <CurrencyText
                value={Math.round(monthlyAmount)}
                currency={currency}
                sx={{ color: WRAP_COLORS.title, fontSize: 'inherit', fontWeight: 700 }}
              />
            </Row>
          </MovingBlock>
        ))}
      </Column>
      {count > 1 && (
        <MovingBlock>
          <Typography sx={getBodyStyle()}>
            <Trans
              t={t}
              i18nKey="repeats.total"
              components={{
                amount: (
                  <CurrencyText
                    value={Math.round(monthlyTotal)}
                    currency={currency}
                    sx={{ color: WRAP_COLORS.fact, fontSize: 'inherit', fontWeight: 700 }}
                  />
                ),
              }}
            />
          </Typography>
        </MovingBlock>
      )}
    </Column>
  );
};

export default RepeatsContent;

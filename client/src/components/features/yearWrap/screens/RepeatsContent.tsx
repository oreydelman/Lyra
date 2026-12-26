import type { RepeatsScreen } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { Trans, useTranslation } from 'react-i18next';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import { getRuledLineStyle } from '@/components/features/yearWrap/styles';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface RepeatsContentProps {
  screen: RepeatsScreen;
  ink: NoteInk;
  currency?: string;
}

const RepeatsContent = ({
  screen: { count, monthlyTotal, largest },
  ink,
  currency,
}: RepeatsContentProps) => {
  const { t } = useTranslation('yearWrap');

  return (
    <Column spacing={2}>
      <Typography variant="h4" component="h2" fontWeight={800}>
        {t('repeats.answer', { count })}
      </Typography>
      <Column>
        {largest.map(({ name, monthlyAmount }) => (
          <Row
            key={name}
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
            sx={getRuledLineStyle(ink)}
          >
            <Typography dir="auto" noWrap>
              {name}
            </Typography>
            <CurrencyText value={Math.round(monthlyAmount)} currency={currency} fontWeight={800} />
          </Row>
        ))}
      </Column>
      {count > 1 && (
        <Typography>
          <Trans
            t={t}
            i18nKey="repeats.total"
            components={{
              amount: (
                <CurrencyText
                  value={Math.round(monthlyTotal)}
                  currency={currency}
                  fontWeight={800}
                />
              ),
            }}
          />
        </Typography>
      )}
    </Column>
  );
};

export default RepeatsContent;

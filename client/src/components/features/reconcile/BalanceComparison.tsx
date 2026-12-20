import { fromCents, toCents } from '@lyra/shared';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import { Card, Divider, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import lyraMark from '@/assets/lyraIconNoBg.webp';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import IconText from '@/components/shared/ui/IconText';

interface BalanceComparisonProps {
  lyraBalance: number;
  bankBalance: number;
}

const BalanceComparison = ({ lyraBalance, bankBalance }: BalanceComparisonProps) => {
  const { t } = useTranslation('reconcile');
  const difference = fromCents(toCents(lyraBalance) - toCents(bankBalance));

  return (
    <Column spacing={1.5}>
      <Card variant="outlined" sx={{ p: 2 }}>
        <Column spacing={1} divider={<Divider />}>
          <Row justifyContent="space-between">
            <IconText
              icon={<img src={lyraMark} alt="" width={18} height={18} />}
              color="text.secondary"
            >
              {t('bank.inLyra')}
            </IconText>
            <CurrencyText value={lyraBalance} />
          </Row>
          <Row justifyContent="space-between">
            <IconText
              icon={<AccountBalanceOutlinedIcon sx={{ fontSize: 18 }} />}
              color="text.secondary"
            >
              {t('bank.inBank')}
            </IconText>
            <CurrencyText value={bankBalance} />
          </Row>
          <Row justifyContent="space-between">
            <Typography fontWeight={700}>{t('bank.difference')}</Typography>
            <CurrencyText value={Math.abs(difference)} fontWeight={700} color="warning.main" />
          </Row>
        </Column>
      </Card>
      {difference !== 0 && (
        <Typography variant="body2" color="text.secondary">
          {t(difference > 0 ? 'bank.lyraMore' : 'bank.bankMore')}
        </Typography>
      )}
    </Column>
  );
};

export default BalanceComparison;

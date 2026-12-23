import { toCents } from '@lyra/shared';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import { Card, Divider } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import lyraMark from '@/assets/lyraIconNoBg.webp';
import GapNotice from '@/components/features/reconcile/GapNotice';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import IconText from '@/components/shared/ui/IconText';

interface BalanceComparisonProps {
  lyraBalance: number;
  bankBalance: number;
}

const BalanceComparison = ({ lyraBalance, bankBalance }: BalanceComparisonProps) => {
  const { t } = useTranslation('reconcile');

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
        </Column>
      </Card>
      <GapNotice
        differenceCents={toCents(lyraBalance) - toCents(bankBalance)}
        bankCents={toCents(bankBalance)}
      />
    </Column>
  );
};

export default BalanceComparison;

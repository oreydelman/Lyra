import { fromCents } from '@lyra/shared';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { isLargeGap } from '@/components/features/reconcile/reconcileTotals';
import { useMoney } from '@/components/features/reconcile/useMoney';
import IconText from '@/components/shared/ui/IconText';

interface GapNoticeProps {
  differenceCents: number;
  bankCents: number;
}

// Amber on purpose: a gap is something to look into, not good or bad money.
const GapNotice = ({ differenceCents, bankCents }: GapNoticeProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();
  const isLyraHigher = differenceCents > 0;
  const amount = money(fromCents(Math.abs(differenceCents)));
  const Arrow = isLyraHigher ? ArrowUpwardIcon : ArrowDownwardIcon;

  return (
    <Column spacing={0.5} aria-live="polite">
      <IconText icon={<Arrow fontSize="small" />} color="warning.main">
        <strong>{t(isLyraHigher ? 'gap.lyraMore' : 'gap.bankMore', { amount })}</strong>
      </IconText>
      <Typography variant="body2" color="text.secondary">
        {isLargeGap(differenceCents, bankCents)
          ? t('gap.largeCauses')
          : t(isLyraHigher ? 'gap.lyraMoreCause' : 'gap.bankMoreCause')}
      </Typography>
    </Column>
  );
};

export default GapNotice;

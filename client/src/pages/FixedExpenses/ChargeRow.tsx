import CallMadeIcon from '@mui/icons-material/CallMade';
import { Button, ButtonBase } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import InstallmentBadge from '@/components/features/transactions/InstallmentBadge';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import FixedExpenseThumbnail from '@/pages/FixedExpenses/FixedExpenseThumbnail';
import {
  CHARGE_ICON_SIZE,
  EXPENSE_ROW,
  getChargeRowStyle,
  getPillButtonStyle,
} from '@/pages/FixedExpenses/styles';
import { useRelativeChargeLabel } from '@/pages/FixedExpenses/useRelativeChargeLabel';
import { FixedExpenseDto } from '@/types/FixedExpense';

interface ChargeRowProps {
  item: FixedExpenseDto;
  onEdit: (item: FixedExpenseDto) => void;
  onCancel: (item: FixedExpenseDto) => void;
}

const ChargeRow = ({ item, onEdit, onCancel }: ChargeRowProps) => {
  const { t } = useTranslation('fixedExpenses');
  const getWhen = useRelativeChargeLabel();

  const details = (
    <ListRowLayout
      {...EXPENSE_ROW}
      icon={<FixedExpenseThumbnail item={item} size={CHARGE_ICON_SIZE} />}
      title={item.name}
      badge={item.installment && <InstallmentBadge installment={item.installment} />}
      subtitle={getWhen(item.nextDate)}
    />
  );

  return (
    <Row sx={getChargeRowStyle()}>
      {/* Editing only asks what kind of expense this is, which installments already answer. */}
      {item.installment ? (
        <Row sx={{ flex: 1, minWidth: 0 }}>{details}</Row>
      ) : (
        <ButtonBase
          onClick={() => onEdit(item)}
          aria-label={t('row.edit', { name: item.name })}
          sx={{
            flex: 1,
            minWidth: 0,
            justifyContent: 'flex-start',
            borderRadius: 3,
            textAlign: 'start',
          }}
        >
          {details}
        </ButtonBase>
      )}
      <CurrencyText value={item.amount} fontWeight={700} sx={{ flexShrink: 0 }} />
      {item.kind === 'subscription' && (
        <Button
          size="small"
          variant="outlined"
          endIcon={<CallMadeIcon sx={{ fontSize: 14 }} />}
          onClick={() => onCancel(item)}
          sx={getPillButtonStyle()}
        >
          {t('row.cancel')}
        </Button>
      )}
    </Row>
  );
};

export default ChargeRow;

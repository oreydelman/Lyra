import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import { Button, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ActionMenu, MenuTriggerButton } from '@oreydelman/myui/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { getEditLimitStyle } from '@/pages/Budgets/components/BudgetsList/styles';

interface BudgetLimitProps {
  label: string;
  limit: number;
  startEditing: () => void;
  removeBudget: () => void;
}

const BudgetLimit = ({ label, limit, startEditing, removeBudget }: BudgetLimitProps) => {
  const { t } = useTranslation('budgets');
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const closeMenu = () => setMenuAnchor(null);

  return (
    <Row alignItems="center" flex={1}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Button
        color="inherit"
        endIcon={<EditIcon sx={{ color: 'text.secondary' }} />}
        onClick={startEditing}
        sx={getEditLimitStyle()}
      >
        <CurrencyText value={limit} variant="inherit" color="inherit" />
      </Button>
      <MenuTriggerButton
        aria-label={t('moreActions')}
        onClick={({ currentTarget }) => setMenuAnchor(currentTarget)}
        sx={{ marginInlineStart: 'auto', marginInlineEnd: -1 }}
      />
      <ActionMenu
        anchorEl={menuAnchor}
        open={!!menuAnchor}
        onClose={closeMenu}
        items={[
          {
            label: t('deleteBudget'),
            icon: DeleteOutlineIcon,
            onClick: () => {
              closeMenu();
              removeBudget();
            },
          },
        ]}
      />
    </Row>
  );
};

export default BudgetLimit;

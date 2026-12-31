import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { ButtonBase, Collapse, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode, useRef, useState } from 'react';

import BudgetAmounts from '@/components/features/budgets/BudgetAmounts';
import BudgetBar from '@/components/features/budgets/BudgetBar';
import { BUDGET_ROW } from '@/components/features/budgets/styles';
import UmbrellaBudgetNotes from '@/components/features/budgets/UmbrellaBudgetNotes';
import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { UmbrellaBudgetItem } from '@/utils/entities/budget';

interface UmbrellaBudgetRowProps {
  umbrella: UmbrellaBudgetItem;
  // A few words at the end of the row, across from the amounts.
  note?: ReactNode;
  isOpenAtFirst?: boolean;
  // Gets the whole row once it is fully open, for a list that has to scroll to show it.
  onOpened?: (row: HTMLElement) => void;
  children: ReactNode;
}

const UmbrellaBudgetRow = ({
  umbrella,
  note,
  isOpenAtFirst = false,
  onOpened,
  children,
}: UmbrellaBudgetRowProps) => {
  const [isOpen, setIsOpen] = useState(isOpenAtFirst);
  const rowRef = useRef<HTMLDivElement>(null);

  const reportOpened = () => {
    if (rowRef.current) {
      onOpened?.(rowRef.current);
    }
  };

  return (
    <Column ref={rowRef} spacing={0.5}>
      <ButtonBase
        onClick={() => setIsOpen(previous => !previous)}
        aria-expanded={isOpen}
        disableRipple
        sx={{
          display: 'block',
          width: '100%',
          textAlign: 'start',
          borderRadius: 1,
          // Drawn inside the row, or a list that scrolls would cut its sides off.
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: -2,
          },
        }}
      >
        <ListRowLayout
          {...BUDGET_ROW}
          icon={<CategoryIconFrame color={umbrella.color} icon={umbrella.icon} />}
          title={umbrella.name}
          subtitle={<BudgetAmounts spent={umbrella.spent} limit={umbrella.limit} />}
          endAction={
            <Column alignItems="flex-end" spacing={0.5} sx={{ flexShrink: 0 }}>
              <ExpandMoreIcon
                sx={{
                  color: 'text.secondary',
                  transform: isOpen ? 'rotate(180deg)' : 'none',
                  transition: 'transform 250ms ease',
                }}
              />
              {note && (
                <Typography variant="body2" color="text.secondary">
                  {note}
                </Typography>
              )}
            </Column>
          }
        />
      </ButtonBase>
      {umbrella.limit !== null && <BudgetBar percent={umbrella.percent} />}
      <UmbrellaBudgetNotes {...umbrella} />
      <Collapse in={isOpen} unmountOnExit onEntered={reportOpened}>
        <Column spacing={2} sx={{ pt: 1.5, paddingInlineStart: 2 }}>
          {children}
        </Column>
      </Collapse>
    </Column>
  );
};

export default UmbrellaBudgetRow;

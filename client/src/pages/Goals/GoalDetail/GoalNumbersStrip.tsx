import { Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import StatLayout from '@/components/shared/ui/StatLayout';

interface GoalNumbersStripProps {
  current: ReactNode;
  target: ReactNode;
  monthly: ReactNode;
}

const GoalNumbersStrip = ({ current, target, monthly }: GoalNumbersStripProps) => {
  const { t } = useTranslation('goals');

  const cells = [
    { label: t('numbers.current'), value: current },
    { label: t('numbers.target'), value: target },
    { label: t('numbers.monthly'), value: monthly },
  ];

  return (
    <Row
      spacing={2}
      alignItems="flex-start"
      sx={{ p: 2, borderRadius: 2, backgroundColor: 'action.hover' }}
    >
      {cells.map(cell => (
        <StatLayout
          key={cell.label}
          {...cell}
          spacing={0.25}
          flex={1}
          labelProps={{ variant: 'caption' }}
          valueProps={{ variant: 'h6' }}
        />
      ))}
    </Row>
  );
};

export default GoalNumbersStrip;

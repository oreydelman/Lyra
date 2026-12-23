import { Box, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { getBalanceBarStyle, getPanelStyle } from '@/pages/Blog/CreditCardBillingCycle/visuals/styles';
import { BalanceStep } from '@/pages/Blog/CreditCardBillingCycle/visuals/types';
import { useVisualContent } from '@/pages/Blog/CreditCardBillingCycle/visuals/useVisualContent';

const BalanceBars = () => {
  const steps = useVisualContent<BalanceStep[]>('balance');
  const highest = Math.max(...steps.map(step => step.amount));

  return (
    <Column component="ul" spacing={2} sx={{ ...getPanelStyle(), listStyle: 'none', m: 0 }}>
      {steps.map(step => (
        <Column key={step.date} component="li" spacing={0.5}>
          <Row alignItems="baseline" justifyContent="space-between" spacing={1}>
            <Typography variant="body2" color="text.secondary">
              {step.date} · {step.label}
              {step.callout && (
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ color: 'text.primary', fontWeight: 600 }}
                >
                  {' · '}
                  {step.callout}
                </Typography>
              )}
            </Typography>
            <CurrencyText
              value={step.amount}
              currency="ILS"
              fontWeight={step.callout ? 700 : 400}
              color="text.primary"
              sx={{ whiteSpace: 'nowrap' }}
            />
          </Row>
          <Box sx={getBalanceBarStyle(step.amount / highest, Boolean(step.callout))} />
        </Column>
      ))}
    </Column>
  );
};

export default BalanceBars;

import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import { getRuleGridStyle, getRuleTileStyle } from '@/pages/Blog/CreditCardBillingCycle/visuals/styles';
import { RuleTile } from '@/pages/Blog/CreditCardBillingCycle/visuals/types';
import { useVisualContent } from '@/pages/Blog/CreditCardBillingCycle/visuals/useVisualContent';

const SalaryRule = () => {
  const chargeLabel = useVisualContent<string>('ruleChargeLabel');
  const tiles = useVisualContent<RuleTile[]>('rule');

  return (
    <Column component="ul" sx={getRuleGridStyle()}>
      {tiles.map(tile => (
        <Column key={tile.salary} component="li" sx={getRuleTileStyle()}>
          <Typography variant="body2" color="text.secondary">
            {tile.salary}
          </Typography>
          <Typography component="p" sx={{ color: 'text.primary', fontWeight: 600 }}>
            {chargeLabel}{' '}
            <Typography component="span" sx={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1.2 }}>
              {tile.chargeDay}
            </Typography>
          </Typography>
          {tile.note && (
            <Typography variant="body2" color="text.secondary">
              {tile.note}
            </Typography>
          )}
        </Column>
      ))}
    </Column>
  );
};

export default SalaryRule;

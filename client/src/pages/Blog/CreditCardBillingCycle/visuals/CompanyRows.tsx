import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import {
  getCompanyRowStyle,
  getDayChipStyle,
  getPanelStyle,
} from '@/pages/Blog/CreditCardBillingCycle/visuals/styles';
import { CompanyRow } from '@/pages/Blog/CreditCardBillingCycle/visuals/types';
import { useVisualContent } from '@/pages/Blog/CreditCardBillingCycle/visuals/useVisualContent';

interface CompanyRowsProps {
  contentKey: string;
}

const CompanyRows = ({ contentKey }: CompanyRowsProps) => {
  const rows = useVisualContent<CompanyRow[]>(contentKey);
  const note = useVisualContent<string>(`${contentKey}Note`);

  return (
    <Column spacing={1}>
      <Column component="ul" sx={{ ...getPanelStyle(), listStyle: 'none', m: 0, py: 0.5 }}>
        {rows.map(row => (
          <Row
            key={row.name}
            component="li"
            alignItems="center"
            justifyContent="space-between"
            sx={getCompanyRowStyle()}
          >
            <Column sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, color: 'text.primary' }}>{row.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {row.detail}
              </Typography>
            </Column>
            {row.days && (
              <Row spacing={0.75} sx={{ flexShrink: 0 }}>
                {row.days.map(day => (
                  <Typography key={day} component="span" sx={getDayChipStyle()}>
                    {day}
                  </Typography>
                ))}
              </Row>
            )}
          </Row>
        ))}
      </Column>
      <Typography variant="body2" color="text.secondary">
        {note}
      </Typography>
    </Column>
  );
};

export default CompanyRows;

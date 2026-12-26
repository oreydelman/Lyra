import { FormControlLabel, Radio, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getWorkspaceOptionStyle } from '@/pages/McpConsent/styles';

interface McpWorkspaceOptionProps {
  value?: string;
  name: ReactNode;
  type: ReactNode;
  isSelected: boolean;
  disabled?: boolean;
}

const McpWorkspaceOption = ({
  value,
  name,
  type,
  isSelected,
  disabled,
}: McpWorkspaceOptionProps) => (
  <FormControlLabel
    value={value}
    disabled={disabled}
    control={<Radio />}
    label={
      <Column sx={{ minWidth: 0 }}>
        <Typography
          variant="body2"
          component="div"
          fontWeight={600}
          sx={{ overflowWrap: 'anywhere' }}
        >
          {name}
        </Typography>
        <Typography variant="caption" component="div" color="text.secondary">
          {type}
        </Typography>
      </Column>
    }
    sx={getWorkspaceOptionStyle(isSelected)}
  />
);

export default McpWorkspaceOption;

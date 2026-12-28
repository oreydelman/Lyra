import EditIcon from '@mui/icons-material/Edit';
import { Checkbox, Chip, Collapse, FormControlLabel, Paper, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getStatusTextColor } from '@/components/features/mcp/getStatusTextColor';
import { getEditingPermissionStyle } from '@/pages/McpConsent/styles';

interface McpEditingPermissionProps {
  label: ReactNode;
  warning?: string;
  isChecked: boolean;
  setIsChecked: (isChecked: boolean) => void;
  disabled?: boolean;
}

const McpEditingPermission = ({
  label,
  warning,
  isChecked,
  setIsChecked,
  disabled,
}: McpEditingPermissionProps) => {
  const { t } = useTranslation('mcp');

  return (
    <Paper variant="outlined" sx={getEditingPermissionStyle}>
      <Column spacing={1}>
        <Row spacing={1} alignItems="center">
          <EditIcon color="warning" fontSize="small" />
          <Typography variant="body2" fontWeight={600} sx={{ flex: 1 }}>
            {t('consent.editing.title')}
          </Typography>
          <Chip
            size="small"
            color="warning"
            variant="outlined"
            label={t('consent.editing.badge')}
            sx={theme => ({ color: getStatusTextColor(theme, 'warning') })}
          />
        </Row>
        <FormControlLabel
          disabled={disabled}
          control={
            <Checkbox
              color="warning"
              checked={isChecked}
              onChange={event => setIsChecked(event.target.checked)}
              sx={{ alignSelf: 'flex-start', py: 0 }}
            />
          }
          label={
            <Column sx={{ minWidth: 0 }}>
              <Typography
                variant="body2"
                component="div"
                fontWeight={600}
                sx={{ overflowWrap: 'anywhere' }}
              >
                {label}
              </Typography>
              <Collapse in={!isChecked}>
                <Typography variant="caption" component="div" color="text.secondary">
                  {t('consent.editing.withoutIt')}
                </Typography>
              </Collapse>
              <Collapse in={isChecked}>
                <Typography variant="caption" component="div">
                  {warning}
                </Typography>
              </Collapse>
            </Column>
          }
          sx={{ mr: 0 }}
        />
      </Column>
    </Paper>
  );
};

export default McpEditingPermission;

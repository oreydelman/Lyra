import { Checkbox, FormControlLabel, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

interface McpFilesCheckboxProps {
  isChecked: boolean;
  setIsChecked: (isChecked: boolean) => void;
  disabled?: boolean;
}

// MUI rather than MyUI, like the app's other checkboxes: MyUI has no checkbox.
const McpFilesCheckbox = ({ isChecked, setIsChecked, disabled }: McpFilesCheckboxProps) => {
  const { t } = useTranslation('mcp');

  return (
    <FormControlLabel
      disabled={disabled}
      control={
        <Checkbox checked={isChecked} onChange={event => setIsChecked(event.target.checked)} />
      }
      label={
        <Column sx={{ minWidth: 0 }}>
          <Typography variant="body2" fontWeight={600}>
            {t('files.label')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('files.description')}
          </Typography>
        </Column>
      }
      sx={{ mr: 0 }}
    />
  );
};

export default McpFilesCheckbox;

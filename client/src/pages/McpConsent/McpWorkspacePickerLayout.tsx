import { FormControl, FormHelperText, FormLabel } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface McpWorkspacePickerLayoutProps {
  children: ReactNode;
  helper: ReactNode;
  disabled?: boolean;
}

const McpWorkspacePickerLayout = ({
  children,
  helper,
  disabled = false,
}: McpWorkspacePickerLayoutProps) => {
  const { t } = useTranslation('mcp');

  return (
    <FormControl required disabled={disabled}>
      <FormLabel sx={{ mb: 0.75, fontWeight: 600, color: 'text.primary' }}>
        {t('consent.workspaceLabel')}
      </FormLabel>
      {children}
      <FormHelperText component="div" sx={{ mx: 0, mt: 0.5 }}>
        {helper}
      </FormHelperText>
    </FormControl>
  );
};

export default McpWorkspacePickerLayout;

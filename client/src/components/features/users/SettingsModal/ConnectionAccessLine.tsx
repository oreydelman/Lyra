import EditIcon from '@mui/icons-material/Edit';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

const ConnectionAccessLine = ({ canEdit }: { canEdit: boolean }) => {
  const { t } = useTranslation('mcp');
  const AccessIcon = canEdit ? EditIcon : VisibilityOutlinedIcon;

  return (
    <Row
      spacing={0.75}
      alignItems="center"
      sx={{ mt: 0.5, color: canEdit ? 'warning.main' : 'success.main' }}
    >
      <AccessIcon sx={{ fontSize: 18 }} />
      <Typography variant="caption" fontWeight={600}>
        {t(canEdit ? 'connectedApps.access.edit' : 'connectedApps.access.view')}
      </Typography>
    </Row>
  );
};

export default ConnectionAccessLine;

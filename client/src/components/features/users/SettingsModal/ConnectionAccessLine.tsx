import EditIcon from '@mui/icons-material/Edit';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getStatusTextColor } from '@/components/features/mcp/getStatusTextColor';

const ConnectionAccessLine = ({ canEdit }: { canEdit: boolean }) => {
  const { t } = useTranslation('mcp');
  const AccessIcon = canEdit ? EditIcon : VisibilityOutlinedIcon;

  return (
    <Row
      spacing={0.75}
      alignItems="center"
      sx={theme => ({
        mt: 0.5,
        color: getStatusTextColor(theme, canEdit ? 'warning' : 'success'),
      })}
    >
      <AccessIcon sx={{ fontSize: 18 }} />
      <Typography variant="caption" fontWeight={600}>
        {t(canEdit ? 'connectedApps.access.edit' : 'connectedApps.access.view')}
      </Typography>
    </Row>
  );
};

export default ConnectionAccessLine;

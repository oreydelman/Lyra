import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { Button, ButtonBase, Divider, Paper, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getHouseholdNameButtonStyle } from '@/components/features/users/SettingsModal/styles';

interface SharedHouseholdCardLayoutProps {
  icon: ReactNode;
  name: ReactNode;
  members: ReactNode;
  invitations: ReactNode;
  canLeave: boolean;
  onEdit?: () => void;
  onLeave?: () => void;
}

const SharedHouseholdCardLayout = ({
  icon,
  name,
  members,
  invitations,
  canLeave,
  onEdit,
  onLeave,
}: SharedHouseholdCardLayoutProps) => {
  const { t } = useTranslation('user');

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Column spacing={2}>
        <ButtonBase
          onClick={onEdit}
          disabled={!onEdit}
          aria-label={t('sharedHousehold.edit.ariaLabel')}
          sx={getHouseholdNameButtonStyle()}
        >
          <Row spacing={1} alignItems="center" sx={{ gap: 1, minWidth: 0 }}>
            {icon}
            <Typography
              variant="h6"
              component="div"
              fontWeight={600}
              sx={{ minWidth: 0, wordBreak: 'break-word' }}
            >
              {name}
            </Typography>
            <EditOutlinedIcon sx={{ color: 'text.secondary', flexShrink: 0, fontSize: '1rem' }} />
          </Row>
        </ButtonBase>

        {members}
        <Divider />
        {invitations}

        {canLeave && (
          <>
            <Divider />
            <Row justifyContent="flex-end">
              <Button
                variant="text"
                color="error"
                size="small"
                startIcon={<LogoutRoundedIcon />}
                onClick={onLeave}
                disabled={!onLeave}
              >
                {t('sharedHousehold.leave.button')}
              </Button>
            </Row>
          </>
        )}
      </Column>
    </Paper>
  );
};

export default SharedHouseholdCardLayout;

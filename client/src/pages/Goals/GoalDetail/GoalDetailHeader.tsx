import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Link, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { getMorphPartProps, morphIntoPage } from '@/utils/morphIntoPage';

interface GoalDetailHeaderProps {
  goalId?: string;
  icon: ReactNode;
  name: ReactNode;
  menu: ReactNode;
}

const GoalDetailHeader = ({ goalId, icon, name, menu }: GoalDetailHeaderProps) => {
  const { t } = useTranslation('goals');
  const navigate = useNavigate();

  const goToGoalsList = () =>
    morphIntoPage({ id: goalId ?? '', changePage: () => navigate('/goals') });

  return (
    <Column spacing={1.5} sx={{ mb: 1.5 }}>
      <Box>
        <Link component="button" onClick={goToGoalsList} underline="hover" sx={{ fontSize: 14 }}>
          <Row alignItems="center" spacing={0.5}>
            <ArrowBackIcon
              sx={{
                fontSize: 16,
                transform: theme => (theme.direction === 'rtl' ? 'rotate(180deg)' : 'none'),
              }}
            />
            <span>{t('detail.back')}</span>
          </Row>
        </Link>
      </Box>
      <Row alignItems="center" spacing={1.5}>
        <Row {...getMorphPartProps('icon')}>{icon}</Row>
        <Row flex={1} minWidth={0}>
          <Typography variant="h5" component="h1" fontWeight={700} {...getMorphPartProps('name')}>
            {name}
          </Typography>
        </Row>
        {menu}
      </Row>
    </Column>
  );
};

export default GoalDetailHeader;

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

import ManagementPage from '@/components/shared/management/ManagementPage';
import { ROUTES } from '@/constants/Routes';

interface MoveExpensesPageLayoutProps {
  title: string;
  children: ReactNode;
}

const MoveExpensesPageLayout = ({ title, children }: MoveExpensesPageLayoutProps) => {
  const { t } = useTranslation('categories');

  return (
    <ManagementPage title={title}>
      <Column spacing={2}>
        <Row>
          <Link
            component={RouterLink}
            to={ROUTES.CATEGORIES_URL}
            underline="hover"
            sx={{ fontSize: 14 }}
          >
            <Row alignItems="center" spacing={0.5}>
              <ArrowBackIcon
                sx={{
                  fontSize: 16,
                  transform: theme => (theme.direction === 'rtl' ? 'rotate(180deg)' : 'none'),
                }}
              />
              <span>{t('moveExpenses.back')}</span>
            </Row>
          </Link>
        </Row>
        {children}
      </Column>
    </ManagementPage>
  );
};

export default MoveExpensesPageLayout;

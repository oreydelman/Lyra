import { Box, Card, CardActionArea, CardContent, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getEllipsisStyle } from '@/pages/Goals/components/GoalsList/styles';
import { getMorphPartProps, getMorphProps } from '@/utils/morphIntoPage';

interface GoalCardLayoutProps {
  goalId?: string;
  icon: ReactNode;
  name: ReactNode;
  importance: ReactNode;
  currentAmount: ReactNode;
  targetAmount: ReactNode;
  progressBar: ReactNode;
  percent: ReactNode;
  status: ReactNode;
  targetDate: ReactNode;
  hoverColor?: string;
  onClick?: () => void;
}

const GoalCardLayout = ({
  goalId,
  icon,
  name,
  importance,
  currentAmount,
  targetAmount,
  progressBar,
  percent,
  status,
  targetDate,
  hoverColor,
  onClick,
}: GoalCardLayoutProps) => (
  <Card
    {...(goalId && getMorphProps(goalId))}
    sx={{
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      '&:hover': hoverColor ? { borderColor: hoverColor, boxShadow: 2 } : undefined,
    }}
  >
    <CardActionArea onClick={onClick} disabled={!onClick}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Column spacing={1.5}>
          <Row spacing={1.5} alignItems="center">
            <Row {...getMorphPartProps('icon')}>{icon}</Row>
            <Column flex={1} spacing={0.25} sx={{ minWidth: 0 }}>
              <Row alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
                <Typography
                  variant="subtitle1"
                  component="div"
                  fontWeight={600}
                  {...getMorphPartProps('name')}
                  sx={getEllipsisStyle()}
                >
                  {name}
                </Typography>
                {importance}
              </Row>
            </Column>
          </Row>

          <Row alignItems="baseline" spacing={1}>
            <Typography variant="h6" component="div" fontWeight={700}>
              {currentAmount}
            </Typography>
            <Typography variant="body2" component="div" color="text.secondary">
              {targetAmount}
            </Typography>
          </Row>

          <Box>
            {progressBar}
            <Typography variant="caption" component="div" color="text.secondary" sx={{ mt: 0.5 }}>
              {percent}
            </Typography>
          </Box>

          <Typography variant="caption" component="div" color="text.secondary">
            {status}
          </Typography>

          <Typography variant="caption" component="div" color="text.disabled">
            {targetDate}
          </Typography>
        </Column>
      </CardContent>
    </CardActionArea>
  </Card>
);

export default GoalCardLayout;

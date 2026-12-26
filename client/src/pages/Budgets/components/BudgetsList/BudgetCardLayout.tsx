import { Card, CardContent, Typography } from '@mui/material';
import { SxProps, Theme } from '@mui/material/styles';
import { Column, Row } from '@oreydelman/myui/layout';
import { MouseEvent, ReactNode } from 'react';

interface BudgetCardLayoutProps {
  progress: ReactNode;
  transactionCount: ReactNode;
  expandButton: ReactNode;
  children?: ReactNode;
  onClick?: () => void;
  onToggleExpand?: (event: MouseEvent) => void;
  sx?: SxProps<Theme>;
}

const BudgetCardLayout = ({
  progress,
  transactionCount,
  expandButton,
  children,
  onClick,
  onToggleExpand,
  sx = {},
}: BudgetCardLayoutProps) => (
  <Card
    sx={[
      { borderRadius: 2, border: '1px solid', borderColor: 'divider' },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
    onClick={onClick}
  >
    <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
      <Column spacing={0.5}>
        <Row spacing={2}>
          <Column flex={1} spacing={0.5}>
            {progress}
          </Column>
        </Row>
        <Row
          alignItems="center"
          spacing={0.5}
          onClick={onToggleExpand}
          sx={{ width: 'fit-content' }}
        >
          <Typography variant="caption" component="div" color="text.secondary">
            {transactionCount}
          </Typography>
          {expandButton}
        </Row>
      </Column>
      {children}
    </CardContent>
  </Card>
);

export default BudgetCardLayout;

import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

interface FailureGroupProps {
  title: string;
  emptyText?: string;
  isEmpty?: boolean;
  children: ReactNode;
}

const FailureGroup = ({ title, emptyText, isEmpty = false, children }: FailureGroupProps) => (
  <Column spacing={1}>
    <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{title}</Typography>
    {isEmpty ? (
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{emptyText}</Typography>
    ) : (
      <Column spacing={0.75}>{children}</Column>
    )}
  </Column>
);

export default FailureGroup;

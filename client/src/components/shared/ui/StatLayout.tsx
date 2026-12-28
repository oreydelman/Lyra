import { Typography, TypographyProps } from '@mui/material';
import { Column, ColumnProps, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

export interface StatLayoutProps extends Omit<ColumnProps, 'children'> {
  label: ReactNode;
  value: ReactNode;
  // Sits beside the label or the value.
  labelAction?: ReactNode;
  valueAction?: ReactNode;
  isValueFirst?: boolean;
  labelProps?: TypographyProps;
  valueProps?: TypographyProps;
  children?: ReactNode;
}

// One figure and what it stands for.
const StatLayout = ({
  label,
  value,
  labelAction,
  valueAction,
  isValueFirst = false,
  labelProps,
  valueProps,
  children,
  ...columnProps
}: StatLayoutProps) => {
  const labelLine = (
    <Row alignItems="center" spacing={0.5}>
      <Typography component="div" variant="body2" color="text.secondary" {...labelProps}>
        {label}
      </Typography>
      {labelAction}
    </Row>
  );
  const valueLine = (
    <Row alignItems="center" flexWrap="wrap" columnGap={0.5} rowGap={0.5}>
      <Typography component="div" fontWeight={700} {...valueProps}>
        {value}
      </Typography>
      {valueAction}
    </Row>
  );

  return (
    <Column {...columnProps}>
      {isValueFirst ? valueLine : labelLine}
      {isValueFirst ? labelLine : valueLine}
      {children}
    </Column>
  );
};

export default StatLayout;

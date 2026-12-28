import { Typography, TypographyProps } from '@mui/material';
import { Column, ColumnProps, Row, RowProps } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

export interface SectionLayoutProps extends Omit<ColumnProps, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  titleProps?: TypographyProps;
  subtitleProps?: TypographyProps;
  headerProps?: Omit<RowProps, 'children'>;
  children: ReactNode;
}

// A titled part of a screen. Inside a card, the card goes around it.
const SectionLayout = ({
  title,
  subtitle,
  action,
  titleProps,
  subtitleProps,
  headerProps,
  children,
  ...columnProps
}: SectionLayoutProps) => {
  const titleText = (
    <Typography variant="h6" fontWeight={700} {...titleProps}>
      {title}
    </Typography>
  );

  const titleBlock = subtitle ? (
    <Column spacing={0.25}>
      {titleText}
      <Typography component="div" variant="body2" color="text.secondary" {...subtitleProps}>
        {subtitle}
      </Typography>
    </Column>
  ) : (
    titleText
  );

  return (
    <Column spacing={1.5} {...columnProps}>
      {action ? (
        <Row alignItems="center" justifyContent="space-between" {...headerProps}>
          {titleBlock}
          {action}
        </Row>
      ) : (
        titleBlock
      )}
      {children}
    </Column>
  );
};

export default SectionLayout;

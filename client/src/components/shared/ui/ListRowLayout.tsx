import { Typography, TypographyProps } from '@mui/material';
import { Column, Row, RowProps } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

export interface ListRowLayoutProps extends Omit<RowProps, 'title'> {
  icon?: ReactNode;
  title: ReactNode;
  badge?: ReactNode;
  subtitle?: ReactNode;
  value?: ReactNode;
  endAction?: ReactNode;
  // More lines under the subtitle.
  children?: ReactNode;
  textSpacing?: number;
  titleProps?: TypographyProps;
  subtitleProps?: TypographyProps;
  valueProps?: TypographyProps;
}

// Icon, title, subtitle and value in one row: MyUI's ListRow, but it takes any content, so a row
// and its skeleton share it. What sets one kind of row apart goes in a style constant both spread.
const ListRowLayout = ({
  icon,
  title,
  badge,
  subtitle,
  value,
  endAction,
  children,
  textSpacing = 0,
  titleProps,
  subtitleProps,
  valueProps,
  ...rowProps
}: ListRowLayoutProps) => {
  const titleText = (
    <Typography component="div" variant="body2" fontWeight={500} noWrap {...titleProps}>
      {title}
    </Typography>
  );

  return (
    <Row alignItems="center" spacing={1.5} {...rowProps}>
      {icon}
      <Column spacing={textSpacing} sx={{ flex: 1, minWidth: 0 }}>
        {badge ? (
          <Row alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
            {titleText}
            {badge}
          </Row>
        ) : (
          titleText
        )}
        {subtitle && (
          <Typography
            component="div"
            variant="caption"
            color="text.secondary"
            noWrap
            {...subtitleProps}
          >
            {subtitle}
          </Typography>
        )}
        {children}
      </Column>
      {value && (
        <Typography
          component="div"
          variant="body1"
          fontWeight={700}
          {...valueProps}
          sx={{ flexShrink: 0, ...valueProps?.sx }}
        >
          {value}
        </Typography>
      )}
      {endAction}
    </Row>
  );
};

export default ListRowLayout;

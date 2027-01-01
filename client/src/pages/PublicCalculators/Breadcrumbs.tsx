import { Link, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import { BreadcrumbItem } from '@/pages/PublicCalculators/buildCalculatorSchemas';
import { getProseStyle } from '@/pages/PublicCalculators/styles';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  const { t } = useTranslation('a11y');

  return (
    <Row
      component="nav"
      aria-label={t('breadcrumb')}
      spacing={0.75}
      flexWrap="wrap"
      sx={getProseStyle()}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <Fragment key={item.path}>
            {isLast ? (
              <Typography variant="caption" color="text.secondary" aria-current="page">
                {item.label}
              </Typography>
            ) : (
              <Link href={item.path} variant="caption" underline="hover" color="text.secondary">
                {item.label}
              </Link>
            )}
            {!isLast && (
              <Typography variant="caption" color="text.disabled" aria-hidden="true">
                ›
              </Typography>
            )}
          </Fragment>
        );
      })}
    </Row>
  );
};

export default Breadcrumbs;

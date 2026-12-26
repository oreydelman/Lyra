import {
  Button,
  Checkbox,
  FormControlLabel,
  Skeleton,
  Switch,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import FieldSkeleton from '@/components/shared/ui/FieldSkeleton';

import ReviewCardLayout from './ReviewCardLayout';
import ReviewTable from './ReviewTable';

const ROW_COUNT = 5;

const ReviewSkeleton = () => {
  const { t } = useTranslation('transactions');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const rows = Array.from({ length: ROW_COUNT }, (_, index) => index);

  const date = <Skeleton width={72} />;
  const nameField = <FieldSkeleton size="small" hiddenLabel />;
  const amount = <Skeleton width={56} sx={{ display: 'inline-block' }} />;
  const categoryField = <FieldSkeleton />;

  return (
    <Column spacing={2}>
      {isMobile ? (
        <Column spacing={1.5}>
          {rows.map(row => (
            <ReviewCardLayout
              key={row}
              date={date}
              nameField={nameField}
              amount={amount}
              categoryField={categoryField}
              applyField={
                <FormControlLabel
                  disabled
                  control={<Switch size="small" />}
                  label={t('review.applyToFuture')}
                />
              }
            />
          ))}
        </Column>
      ) : (
        <ReviewTable
          rows={rows.map(row => ({
            id: String(row),
            cells: {
              date,
              name: nameField,
              amount,
              category: categoryField,
              applyToFuture: <Checkbox disabled />,
            },
          }))}
        />
      )}
      <Row justifyContent="flex-end">
        <Button variant="contained" disabled>
          {t('review.saveCount', { count: 0 })}
        </Button>
      </Row>
    </Column>
  );
};

export default ReviewSkeleton;

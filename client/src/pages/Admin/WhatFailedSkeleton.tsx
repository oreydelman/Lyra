import { Divider, Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import SkeletonText from '@/components/shared/ui/SkeletonText';

import FailureGroup from './FailureGroup';

const GROUPS = [
  { titleKey: 'failures.imports.title', rowCount: 2 },
  { titleKey: 'failures.firstTransaction.title', rowCount: 2 },
  { titleKey: 'failures.crashes.title', rowCount: 1 },
];

const WhatFailedSkeleton = () => {
  const { t } = useTranslation('admin');

  return (
    <Column spacing={2}>
      <SkeletonText variant="caption" width={240} />
      <Column spacing={2} divider={<Divider />}>
        {GROUPS.map(({ titleKey, rowCount }) => (
          <FailureGroup key={titleKey} title={t(titleKey)}>
            {Array.from({ length: rowCount }, (_, index) => (
              <Row
                key={index}
                justifyContent="space-between"
                sx={{ fontSize: 13, lineHeight: 1.5 }}
              >
                <Skeleton width={144} />
                <Skeleton width={96} />
              </Row>
            ))}
          </FailureGroup>
        ))}
      </Column>
    </Column>
  );
};

export default WhatFailedSkeleton;

import { Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

const McpConsentSkeleton = () => (
  <Column spacing={{ xs: 2, sm: 3 }}>
    <Row spacing={1.5} alignItems="center">
      <Skeleton variant="rounded" width={48} height={48} sx={{ borderRadius: 3, flexShrink: 0 }} />
      <Column spacing={1} flex={1}>
        <Skeleton variant="rounded" height={20} width="95%" />
        <Skeleton variant="rounded" height={20} width="60%" />
      </Column>
    </Row>
    <Skeleton variant="rounded" height={150} />
    <Column spacing={0.75}>
      <Skeleton variant="rounded" height={22} width="55%" />
      <Skeleton variant="rounded" height={48} />
      <Skeleton variant="rounded" height={16} width="80%" />
    </Column>
    <Row spacing={1.5} alignItems="center">
      <Skeleton variant="circular" width={36} height={36} sx={{ flexShrink: 0 }} />
      <Skeleton variant="rounded" height={34} width="55%" />
    </Row>
    <Row spacing={1.5}>
      <Skeleton variant="rounded" height={48} sx={{ flex: 1 }} />
      <Skeleton variant="rounded" height={48} sx={{ flex: 2 }} />
    </Row>
  </Column>
);

export default McpConsentSkeleton;

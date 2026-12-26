import { Button, Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import McpConsentLayout from '@/pages/McpConsent/McpConsentLayout';
import McpWorkspaceOption from '@/pages/McpConsent/McpWorkspaceOption';
import McpWorkspacePickerLayout from '@/pages/McpConsent/McpWorkspacePickerLayout';
import { SIGNED_IN_AVATAR_SIZE, SIGNED_IN_ROW } from '@/pages/McpConsent/styles';

const McpConsentSkeleton = () => {
  const { t } = useTranslation('mcp');

  return (
    <McpConsentLayout
      title={
        <>
          <Skeleton width="95%" />
          <Skeleton width="60%" />
        </>
      }
      workspacePicker={
        <McpWorkspacePickerLayout helper={<Skeleton width="80%" />}>
          <McpWorkspaceOption
            isSelected={false}
            disabled
            name={<Skeleton width={96} />}
            type={<Skeleton width={48} />}
          />
        </McpWorkspacePickerLayout>
      }
      signedInAs={
        <ListRowSkeleton
          {...SIGNED_IN_ROW}
          icon={
            <Skeleton
              variant="circular"
              width={SIGNED_IN_AVATAR_SIZE}
              height={SIGNED_IN_AVATAR_SIZE}
              sx={{ flexShrink: 0 }}
            />
          }
          titleWidth={144}
          subtitleWidth={160}
        />
      }
      redirectNotice={<Skeleton width={208} sx={{ mx: 'auto' }} />}
      actions={
        <>
          <Button variant="outlined" size="large" disabled sx={{ flex: 1, borderRadius: 2 }}>
            {t('consent.deny')}
          </Button>
          <Button variant="contained" size="large" disabled sx={{ flex: 2, borderRadius: 2 }}>
            {t('consent.allow')}
          </Button>
        </>
      }
    />
  );
};

export default McpConsentSkeleton;

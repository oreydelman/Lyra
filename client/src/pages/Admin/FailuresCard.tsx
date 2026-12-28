import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { ButtonBase, Card, Collapse, Typography } from '@mui/material';
import { ErrorState } from '@oreydelman/myui';
import { Column } from '@oreydelman/myui/layout';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import FailuresCardSkeleton from './FailuresCardSkeleton';
import {
  getExpandIconStyle,
  getFailuresSummaryStyle,
  getFailuresToggleStyle,
  getWarningTextStyle,
} from './styles';
import { hasNothingFailed, summarizeFailures } from './summarizeFailures';
import { useAdminFailures } from './useAdminFailures';
import WhatFailedSection from './WhatFailedSection';

// Not MyUI: ExpandableSection has a plain title, and this header carries a status icon and color.
const FailuresCard = () => {
  const { t } = useTranslation('admin');
  const { data, isLoading, refetch } = useAdminFailures();
  const [isExpanded, setIsExpanded] = useState(false);
  const detailsId = useId();

  if (isLoading) {
    return <FailuresCardSkeleton />;
  }

  if (!data) {
    return (
      <Card>
        <ErrorState message={t('failures.error')} onRetry={refetch} />
      </Card>
    );
  }

  const isCalm = hasNothingFailed(data);

  return (
    <Card>
      <ButtonBase
        onClick={() => setIsExpanded(current => !current)}
        aria-expanded={isExpanded}
        aria-controls={detailsId}
        sx={getFailuresToggleStyle()}
      >
        {isCalm ? (
          <CheckCircleOutlinedIcon sx={{ fontSize: 20, color: 'success.main' }} />
        ) : (
          <WarningAmberRoundedIcon sx={[{ fontSize: 20 }, getWarningTextStyle]} />
        )}
        <Typography component="span" sx={getFailuresSummaryStyle(isCalm)}>
          {summarizeFailures(t, data)}
        </Typography>
        <Typography component="span" sx={{ fontSize: 13, color: 'text.secondary', flexShrink: 0 }}>
          {t('failures.days', { count: data.days })}
        </Typography>
        <ExpandMoreIcon fontSize="small" sx={getExpandIconStyle(isExpanded)} />
      </ButtonBase>

      <Collapse id={detailsId} in={isExpanded} timeout="auto" unmountOnExit>
        <Column sx={{ px: 2, pb: 2 }}>
          <WhatFailedSection report={data} />
        </Column>
      </Collapse>
    </Card>
  );
};

export default FailuresCard;

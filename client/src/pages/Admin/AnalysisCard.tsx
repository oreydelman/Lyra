import { Divider } from '@mui/material';
import { ExpandableSection, SectionCard } from '@oreydelman/myui';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { AnalyticsOverviewDto } from '@/types/Admin';

import CopySnapshotButton from './CopySnapshotButton';
import DownloadBackupButton from './DownloadBackupButton';
import FunnelChart from './FunnelChart';
import FunnelChartSkeleton from './FunnelChartSkeleton';
import { ADOPTION_ROWS, FUNNEL_ROWS, FunnelRow } from './funnelRows';
import RetentionSection from './RetentionSection';
import SignupUsageSection from './SignupUsageSection';
import YearWrapUsageSection from './YearWrapUsageSection';

interface AnalysisCardProps {
  overview?: AnalyticsOverviewDto;
}

const AnalysisCard = ({ overview }: AnalysisCardProps) => {
  const { t } = useTranslation('admin');

  const renderChart = (rows: FunnelRow[]) => (
    <Column sx={{ px: 2, py: 1.5 }}>
      {overview ? <FunnelChart rows={rows} data={overview} /> : <FunnelChartSkeleton rows={rows} />}
    </Column>
  );

  return (
    <SectionCard title={t('analysis.title')}>
      <Row sx={{ flexWrap: 'wrap', gap: 1 }}>
        <CopySnapshotButton />
        <DownloadBackupButton />
      </Row>
      <Column divider={<Divider />} sx={{ mx: -2 }}>
        <ExpandableSection title={t('funnel.title')}>{renderChart(FUNNEL_ROWS)}</ExpandableSection>
        <ExpandableSection title={t('adoption.title')}>
          {renderChart(ADOPTION_ROWS)}
        </ExpandableSection>
        <ExpandableSection title={t('retention.title')}>
          <Column sx={{ px: 2, py: 1.5 }}>
            <RetentionSection />
          </Column>
        </ExpandableSection>
        <ExpandableSection title={t('signupReport.title')}>
          <Column sx={{ px: 2, py: 1.5 }}>
            <SignupUsageSection />
          </Column>
        </ExpandableSection>
        <ExpandableSection title={t('yearWrap.title')}>
          <Column sx={{ px: 2, py: 1.5 }}>
            <YearWrapUsageSection />
          </Column>
        </ExpandableSection>
      </Column>
    </SectionCard>
  );
};

export default AnalysisCard;

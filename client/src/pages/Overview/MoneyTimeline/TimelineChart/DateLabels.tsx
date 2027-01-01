import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { usePlotArea, useXAxisScale } from 'recharts';

import ChartLabel from '@/pages/Overview/MoneyTimeline/TimelineChart/ChartLabel';
import { placeDateLabels } from '@/pages/Overview/MoneyTimeline/TimelineChart/placeDateLabels';
import { DATE_LABEL_OFFSET } from '@/pages/Overview/MoneyTimeline/TimelineChart/styles';
import { listMonthStarts } from '@/utils/entities/cashTimeline';
import { getMonthName } from '@/utils/monthNames';

interface DateLabelsProps {
  today: string;
  lastDay: string;
  lowestDay: string;
}

const DateLabels = ({ today, lastDay, lowestDay }: DateLabelsProps) => {
  const { t, i18n } = useTranslation('overview');
  const plotArea = usePlotArea();
  const getX = useXAxisScale();

  if (!plotArea || !getX) {
    return null;
  }

  const toLabel = (date: string) => {
    const day = dayjs(date);

    return {
      text: t('timeline.chart.date', {
        day: day.date(),
        month: getMonthName(day.month(), i18n.language, 'short'),
      }),
      x: getX(day.valueOf()) ?? 0,
    };
  };
  const isLowestAtAnEnd = lowestDay === today || lowestDay === lastDay;

  const labels = placeDateLabels({
    left: plotArea.x,
    right: plotArea.x + plotArea.width,
    firstDay: t('timeline.today'),
    lastDay: toLabel(lastDay).text,
    lowest: isLowestAtAnEnd ? undefined : { ...toLabel(lowestDay), isBold: true },
    monthStarts: listMonthStarts(today, lastDay).map(toLabel),
  });

  return labels.map(label => (
    <ChartLabel key={label.text} {...label} y={plotArea.y + plotArea.height + DATE_LABEL_OFFSET} />
  ));
};

export default DateLabels;

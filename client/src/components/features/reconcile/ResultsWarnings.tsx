import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import Note from '@/components/features/reconcile/Note';

interface ResultsWarningsProps {
  isNotFinal: boolean;
  isCoverageIncomplete: boolean;
}

// Both doubts are about the files, so they share one box instead of stacking two.
const ResultsWarnings = ({ isNotFinal, isCoverageIncomplete }: ResultsWarningsProps) => {
  const { t } = useTranslation('reconcile');
  const notes = [
    isNotFinal && t('results.notFinal'),
    isCoverageIncomplete && t('results.coverage'),
  ].filter((note): note is string => !!note);

  if (notes.length === 0) {
    return null;
  }

  return (
    <Note tone="warning">
      <Column spacing={0.5}>
        {notes.map(note => (
          <span key={note}>{note}</span>
        ))}
      </Column>
    </Note>
  );
};

export default ResultsWarnings;

import CategorizeRows from '@/components/features/reconcile/CategorizeRows';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
import { ImportWizardProvider } from '@/pages/Import/ImportWizardContext';

interface CategorizeRowsStepProps {
  flow: ReconcileFlow;
}

const CategorizeRowsStep = ({ flow }: CategorizeRowsStepProps) => (
  <ImportWizardProvider>
    <CategorizeRows flow={flow} />
  </ImportWizardProvider>
);

export default CategorizeRowsStep;

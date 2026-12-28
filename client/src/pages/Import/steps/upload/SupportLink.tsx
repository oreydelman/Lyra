import { Link } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { SUPPORT_EMAIL } from '@/constants/Support';
import { buildSupportMailto } from '@/pages/Import/utils/buildSupportMailto';
import { ImportProblem, isFileProblem } from '@/pages/Import/utils/importProblem';

interface SupportLinkProps {
  problem: ImportProblem;
}

const SupportLink = ({ problem }: SupportLinkProps) => {
  const { t } = useTranslation('transactions');
  const kind = isFileProblem(problem) ? 'file' : 'general';

  const mailto = buildSupportMailto({
    email: SUPPORT_EMAIL,
    subject: t('importWizard.support.subject'),
    body: t(`importWizard.support.${kind}.body`, {
      problem: t(`importWizard.problem.${problem}.title`),
    }),
  });

  return (
    <Link href={mailto} variant="body2" color="text.secondary" textAlign="center">
      {t('importWizard.upload.supportLink')}
    </Link>
  );
};

export default SupportLink;

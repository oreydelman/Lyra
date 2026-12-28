import { Alert, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { ImportPreview } from '@/pages/Import/types/importWizard';

import { getFadeStyle } from './styles';

interface UploadPreviewProps {
  preview: ImportPreview;
}

const UploadPreview = ({ preview }: UploadPreviewProps) => {
  const { t } = useTranslation('transactions');
  const isBankStatement = preview.format === 'bank-statement';

  const summary = [
    preview.dateRange &&
      t('importWizard.upload.dateRange', {
        from: preview.dateRange.from,
        to: preview.dateRange.to,
      }),
    t(
      isBankStatement
        ? 'importWizard.upload.detectedFormatBankStatement'
        : 'importWizard.upload.detectedFormatCreditCard'
    ),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Column spacing={1.5} width="100%" sx={getFadeStyle()}>
      <Typography variant="caption" color="text.secondary" textAlign="center">
        {summary}
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t('importWizard.upload.col.date')}</TableCell>
            <TableCell>{t('importWizard.upload.col.name')}</TableCell>
            <TableCell sx={{ textAlign: 'end' }}>{t('importWizard.upload.col.amount')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {preview.sample.map((row, i) => {
            const displayAmount = isBankStatement ? -row.amount : row.amount;

            return (
              <TableRow key={i}>
                <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>
                  {row.date}
                </TableCell>
                <TableCell>{row.name || '—'}</TableCell>
                <TableCell
                  sx={{ textAlign: 'end', color: displayAmount < 0 ? 'error.main' : 'inherit' }}
                >
                  <span dir="ltr" style={{ unicodeBidi: 'embed' }}>
                    {displayAmount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {preview.warnings.length > 0 && <Alert severity="warning">{preview.warnings.join(' ')}</Alert>}
    </Column>
  );
};

export default UploadPreview;

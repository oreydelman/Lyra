import DownloadIcon from '@mui/icons-material/Download';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { CircularProgress, IconButton } from '@mui/material';
import { ActionMenu } from '@oreydelman/myui/ui';
import { Dayjs } from 'dayjs';
import { MouseEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import { useTransactions } from '@/hooks/entities/useTransactions';
import { useExportTransactions } from '@/hooks/useExportTransactions';

interface DataTransferMenuProps {
  selectedMonth: Dayjs;
}

const DataTransferMenu = ({ selectedMonth }: DataTransferMenuProps) => {
  const { t } = useTranslation('transactions');
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const { mutate: exportMonth, isPending: isExporting } = useExportTransactions();
  const { transactions } = useTransactions(selectedMonth.year(), selectedMonth.month());
  const hasTransactions = transactions.length > 0;

  const openMenu = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const closeMenu = () => setAnchorEl(null);

  return (
    <>
      <IconButton
        size="medium"
        onClick={openMenu}
        aria-label={t('dataTransfer.title')}
        aria-haspopup="menu"
        aria-expanded={anchorEl !== null}
      >
        {isExporting ? <CircularProgress size={20} /> : <UploadFileIcon fontSize="small" />}
      </IconButton>
      <ActionMenu
        anchorEl={anchorEl}
        open={anchorEl !== null}
        onClose={closeMenu}
        items={[
          {
            label: t('dataTransfer.import'),
            icon: UploadFileIcon,
            onClick: () => navigate(ROUTES.IMPORT_URL),
          },
          {
            label: t('dataTransfer.export'),
            icon: DownloadIcon,
            onClick: () => exportMonth(selectedMonth.format('YYYY-MM')),
            disabled: isExporting || !hasTransactions,
            tooltip: hasTransactions ? undefined : t('dataTransfer.nothingToExport'),
          },
        ]}
      />
    </>
  );
};

export default DataTransferMenu;

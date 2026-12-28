import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import { Button, ButtonBase, Chip, Collapse } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import CategoryBatchLayout from '@/components/features/mcp/categoryChanges/CategoryBatchLayout';
import CategoryChangeRow from '@/components/features/mcp/categoryChanges/CategoryChangeRow';
import { formatBatchTime } from '@/components/features/mcp/categoryChanges/formatBatchTime';
import {
  BATCH_HEADER_ROW,
  getBatchToggleStyle,
  getExpandIconStyle,
} from '@/components/features/mcp/categoryChanges/styles';
import UndoBatchDialog from '@/components/features/mcp/categoryChanges/UndoBatchDialog';
import UndoSummary from '@/components/features/mcp/categoryChanges/UndoSummary';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { useOpen } from '@/hooks/common/useOpen';
import { McpCategoryBatch } from '@/types/McpCategoryBatch';

// What the server sends in place of someone who left or deleted their account.
const FORMER_MEMBER = '__anonymous__';

interface CategoryBatchCardProps {
  batch: McpCategoryBatch;
  isOpenAtFirst: boolean;
}

const CategoryBatchCard = ({ batch, isOpenAtFirst }: CategoryBatchCardProps) => {
  const { t } = useTranslation('mcp');
  const [isOpen, setIsOpen] = useState(isOpenAtFirst);
  const [isUndoDialogOpen, openUndoDialog, closeUndoDialog] = useOpen();
  const skipped = batch.changes.filter(change => change.skipReason);
  const details = [
    formatBatchTime(batch.savedAt, t),
    t('categoryChanges.count', { count: batch.changes.length }),
  ];

  const openWhatStayed = (undone: McpCategoryBatch) =>
    setIsOpen(wasOpen => wasOpen || undone.changes.some(change => change.skipReason));

  return (
    <CategoryBatchLayout
      header={
        <ButtonBase
          onClick={() => setIsOpen(previous => !previous)}
          aria-expanded={isOpen}
          disableRipple
          sx={getBatchToggleStyle()}
        >
          <ListRowLayout
            {...BATCH_HEADER_ROW}
            icon={<SmartToyOutlinedIcon sx={{ color: 'text.secondary' }} />}
            title={
              batch.userName === FORMER_MEMBER
                ? t('categoryChanges.madeByFormerMember', { app: batch.appName })
                : t('categoryChanges.madeBy', { app: batch.appName, name: batch.userName })
            }
            subtitle={details.join(' · ')}
            endAction={
              <Row spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
                {batch.undoneAt && (
                  <Chip size="small" variant="outlined" label={t('categoryChanges.undone')} />
                )}
                <ExpandMoreIcon sx={getExpandIconStyle(isOpen)} />
              </Row>
            }
          />
        </ButtonBase>
      }
      action={
        !batch.undoneAt && (
          <Button
            variant="outlined"
            color="inherit"
            fullWidth
            onClick={openUndoDialog}
            sx={{ mt: isOpen ? 0 : 1.5, borderRadius: 2, transition: 'margin 250ms ease' }}
          >
            {t('categoryChanges.undo')}
          </Button>
        )
      }
    >
      <Collapse in={isOpen} unmountOnExit>
        {batch.undoneAt && (
          <UndoSummary
            restoredCount={batch.changes.length - skipped.length}
            skippedCount={skipped.length}
          />
        )}
        <Column component="ul" sx={{ m: 0, p: 0, mt: batch.undoneAt ? 0 : 1.5 }}>
          {(skipped.length > 0 ? skipped : batch.changes).map((change, index) => (
            <CategoryChangeRow key={index} change={change} />
          ))}
        </Column>
      </Collapse>

      {isUndoDialogOpen && (
        <UndoBatchDialog
          isOpen={isUndoDialogOpen}
          closeDialog={closeUndoDialog}
          batch={batch}
          showUndone={openWhatStayed}
        />
      )}
    </CategoryBatchLayout>
  );
};

export default CategoryBatchCard;

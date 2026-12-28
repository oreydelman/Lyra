import { AddSubCategoriesDTO, MAX_SUBS_PER_REQUEST } from '@lyra/shared';
import { Button, CircularProgress } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { AddTile, RowEntrance } from '@oreydelman/myui/ui';
import { FormEvent, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCategoryName } from '@/hooks/entities/useCategoryName';
import SubNameField from '@/pages/Categories/components/dialogs/AddSubCategoriesDialog/SubNameField';
import DialogStep from '@/pages/Categories/components/dialogs/DialogStep';
import { CategoryDto } from '@/types/Category';

interface NamesStepProps {
  title: string;
  category: CategoryDto;
  isSaving: boolean;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
}

const NamesStep = ({ title, category, isSaving, onSubmit, onCancel }: NamesStepProps) => {
  const { t } = useTranslation('categories');
  const { t: tCommon } = useTranslation('common');
  const getCategoryName = useCategoryName();
  const { control } = useFormContext<AddSubCategoriesDTO>();
  const { fields, append, remove } = useFieldArray({ control, name: 'subs' });
  const [firstFieldId] = useState(fields[0]?.id);

  return (
    <form noValidate onSubmit={onSubmit}>
      <DialogStep
        title={title}
        description={t('subs.why', { name: getCategoryName(category) })}
        actions={
          <>
            <Button variant="outlined" onClick={onCancel} disabled={isSaving}>
              {tCommon('buttons.cancel')}
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSaving}
              startIcon={isSaving && <CircularProgress size={16} color="inherit" />}
            >
              {tCommon('buttons.save')}
            </Button>
          </>
        }
      >
        <Column spacing={1.25}>
          {fields.map((field, index) => (
            <RowEntrance key={field.id} isNew={field.id !== firstFieldId}>
              <SubNameField
                index={index}
                color={category.color}
                onRemove={fields.length > 1 ? () => remove(index) : undefined}
              />
            </RowEntrance>
          ))}
          {fields.length < MAX_SUBS_PER_REQUEST && (
            <AddTile
              variant="bar"
              label={t('subs.another')}
              onClick={() => append({ name: '', icon: category.icon })}
            />
          )}
        </Column>
      </DialogStep>
    </form>
  );
};

export default NamesStep;

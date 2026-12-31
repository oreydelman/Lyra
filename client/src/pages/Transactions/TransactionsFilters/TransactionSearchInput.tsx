import SearchIcon from '@mui/icons-material/Search';
import { IconButton, InputAdornment } from '@mui/material';
import { ClearIcon } from '@mui/x-date-pickers';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { getSearchInputStyle } from '@/pages/Transactions/TransactionsFilters/styles';
import { TransactionPageFormValues } from '@/types/Transaction';

const TransactionSearchInput = () => {
  const { t } = useTranslation('transactions');
  const { control, setValue } = useFormContext<TransactionPageFormValues>();
  const searchValue = useWatch({ control, name: 'searchValue' });

  return (
    <Column flex={1} sx={{ minWidth: { xs: 0, md: 220 } }}>
      <TextInput
        variant="outlined"
        name="searchValue"
        placeholder={t('search.placeholder')}
        value={searchValue ?? ''}
        size="small"
        sx={getSearchInputStyle()}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchValue && (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setValue('searchValue', '')}
                  aria-label={t('a11y:clearSearch')}
                  edge="end"
                  sx={{ width: 44, height: 44 }}
                >
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </Column>
  );
};

export default TransactionSearchInput;

import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { FormHelperText } from '@mui/material';

import IconText from '@/components/shared/ui/IconText';
import { AuthErrorInfo } from '@/utils/authErrors';

import { useAuthErrorMessage } from './AuthErrorAlert';

// Looks like the error under a form field, since the code boxes are not a single field.
const CodeErrorLine = ({ error }: { error: AuthErrorInfo | null }) => {
  const messageFor = useAuthErrorMessage();

  if (!error) {
    return null;
  }

  return (
    <FormHelperText error component="div" sx={{ m: 0 }}>
      <IconText icon={<ErrorOutlineIcon fontSize="small" />} role="alert">
        {messageFor(error)}
      </IconText>
    </FormHelperText>
  );
};

export default CodeErrorLine;

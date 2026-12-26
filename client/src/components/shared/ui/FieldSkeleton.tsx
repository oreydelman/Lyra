import { Skeleton, TextField, TextFieldProps } from '@mui/material';

// Sized by a real, invisible text field, so it's always as tall as the field it stands for.
const FieldSkeleton = (textFieldProps: TextFieldProps) => (
  <Skeleton variant="rounded" width="100%" sx={{ maxWidth: 'none' }}>
    <TextField fullWidth {...textFieldProps} />
  </Skeleton>
);

export default FieldSkeleton;

import { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { AuthErrorInfo } from '@/utils/authErrors';

// Server-side validation answers name fields and rule keys; they land on the matching inputs.
export const applyFieldErrors = <T extends FieldValues>(
  error: AuthErrorInfo,
  setError: UseFormSetError<T>
) => {
  error.fields.forEach(({ field, rule }) => {
    setError(field as Path<T>, { type: 'server', message: rule });
  });

  return error.fields.length > 0;
};

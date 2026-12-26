import { TextField } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ClipboardEvent, KeyboardEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { getCodeBoxStyle } from './styles';

export const CODE_LENGTH = 6;

interface CodeInputProps {
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  hasError?: boolean;
  disabled?: boolean;
  isAccepted?: boolean;
  autoFocus?: boolean;
}

const digitsOnly = (text: string) => text.replace(/\D/g, '');

// Lyra-only: MyUI has no one-time-code input yet. Codes read left to right in every language.
const CodeInput = ({
  value,
  onChange,
  onComplete,
  hasError = false,
  disabled = false,
  isAccepted = false,
  autoFocus = false,
}: CodeInputProps) => {
  const { t } = useTranslation('login');
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  // Focus moves before React re-renders, so the focus handler reads the code from here, not from props.
  const latestValue = useRef(value);
  latestValue.current = value;
  const digits = Array.from({ length: CODE_LENGTH }, (_, index) => value[index] ?? '');

  const focusBox = (index: number) => {
    inputs.current[Math.max(0, Math.min(index, CODE_LENGTH - 1))]?.focus();
  };

  const commit = (next: string) => {
    const code = next.slice(0, CODE_LENGTH);
    latestValue.current = code;
    onChange(code);

    if (code.length === CODE_LENGTH) {
      onComplete?.(code);
    }
  };

  const typeDigits = (index: number, typed: string) => {
    const clean = digitsOnly(typed);

    if (!clean) {
      return;
    }

    const next = (value.slice(0, index) + clean).slice(0, CODE_LENGTH);
    commit(next);
    focusBox(next.length);
  };

  const pasteCode = (event: ClipboardEvent<HTMLDivElement>) => {
    const pasted = digitsOnly(event.clipboardData.getData('text'));

    if (!pasted) {
      return;
    }

    event.preventDefault();
    commit(pasted);
    focusBox(pasted.length);
  };

  const handleKey = (index: number, event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Backspace') {
      return;
    }

    event.preventDefault();
    const removeAt = digits[index] ? index : index - 1;

    if (removeAt < 0) {
      return;
    }

    latestValue.current = value.slice(0, removeAt);
    onChange(latestValue.current);
    focusBox(removeAt);
  };

  return (
    <Row
      spacing={1}
      // Margin spacing is mirrored in Hebrew, while this row stays left to right.
      useFlexGap
      justifyContent="center"
      dir="ltr"
      onPaste={pasteCode}
      role="group"
      aria-label={t('fields.code')}
    >
      {digits.map((digit, index) => (
        <TextField
          key={index}
          value={digit}
          // A disabled box would override the green border.
          disabled={disabled && !isAccepted}
          error={hasError}
          autoFocus={autoFocus && index === 0}
          inputRef={element => {
            inputs.current[index] = element;
          }}
          onChange={event => typeDigits(index, event.target.value.slice(-CODE_LENGTH))}
          onKeyDown={event => handleKey(index, event)}
          onFocus={() => focusBox(Math.min(index, latestValue.current.length))}
          sx={getCodeBoxStyle(index, index === value.length && !disabled, hasError, isAccepted)}
          slotProps={{
            htmlInput: {
              inputMode: 'numeric',
              autoComplete: index === 0 ? 'one-time-code' : 'off',
              maxLength: CODE_LENGTH,
              'aria-label': t('verify.codeLabel', { index: index + 1 }),
              'data-testid': `code-digit-${index}`,
            },
          }}
        />
      ))}
    </Row>
  );
};

export default CodeInput;

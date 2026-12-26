import { fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import CodeInput from '@/components/features/auth/CodeInput';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

const Harness = ({
  onComplete,
  initial = '',
}: {
  onComplete?: (code: string) => void;
  initial?: string;
}) => {
  const [code, setCode] = useState(initial);

  return (
    <>
      <CodeInput value={code} onChange={setCode} onComplete={onComplete} />
      <output data-testid="value">{code}</output>
    </>
  );
};

const box = (index: number) => screen.getByTestId(`code-digit-${index}`);

describe('CodeInput', () => {
  it('has six labelled boxes that read left to right and offer one-time-code autofill', () => {
    renderWithProviders(<Harness />);

    expect(screen.getByRole('group', { name: t('login:fields.code') })).toHaveAttribute(
      'dir',
      'ltr'
    );
    expect(screen.getAllByRole('textbox')).toHaveLength(6);
    expect(screen.getByLabelText(t('login:verify.codeLabel', { index: 1 }))).toHaveAttribute(
      'autocomplete',
      'one-time-code'
    );
    expect(screen.getByLabelText(t('login:verify.codeLabel', { index: 6 }))).toHaveAttribute(
      'autocomplete',
      'off'
    );
    expect(box(0)).toHaveAttribute('inputmode', 'numeric');
  });

  it('moves to the next box as digits are typed and reports the full code once', async () => {
    const onComplete = vi.fn();
    const { user } = renderWithProviders(<Harness onComplete={onComplete} />);

    await user.click(box(0));
    await user.keyboard('12345');
    expect(box(5)).toHaveFocus();
    expect(onComplete).not.toHaveBeenCalled();

    await user.keyboard('6');
    expect(screen.getByTestId('value')).toHaveTextContent('123456');
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('123456');
  });

  it('ignores letters and spaces', async () => {
    const { user } = renderWithProviders(<Harness />);

    await user.click(box(0));
    await user.keyboard('a 1b');
    expect(screen.getByTestId('value')).toHaveTextContent(/^1$/);
  });

  it('fills every box from a pasted code, keeping only digits', () => {
    const onComplete = vi.fn();
    renderWithProviders(<Harness onComplete={onComplete} />);

    fireEvent.paste(box(0), { clipboardData: { getData: () => ' 987-654 ' } });
    expect(screen.getByTestId('value')).toHaveTextContent('987654');
    expect(onComplete).toHaveBeenCalledWith('987654');
  });

  it('cuts a longer paste to six digits and ignores a paste with no digits', () => {
    renderWithProviders(<Harness />);

    fireEvent.paste(box(0), { clipboardData: { getData: () => 'code: none' } });
    expect(screen.getByTestId('value')).toBeEmptyDOMElement();

    fireEvent.paste(box(0), { clipboardData: { getData: () => '12345678' } });
    expect(screen.getByTestId('value')).toHaveTextContent(/^123456$/);
  });

  it('steps back with backspace', async () => {
    const { user } = renderWithProviders(<Harness initial="123" />);

    await user.click(box(3));
    await user.keyboard('{Backspace}');
    expect(screen.getByTestId('value')).toHaveTextContent(/^12$/);
    expect(box(2)).toHaveFocus();
  });

  it('keeps focus on the first empty box when a later box is tapped', async () => {
    const { user } = renderWithProviders(<Harness initial="12" />);

    await user.click(box(5));
    expect(box(2)).toHaveFocus();
  });
});

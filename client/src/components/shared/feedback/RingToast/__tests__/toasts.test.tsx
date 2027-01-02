import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import QuestionToast from '@/components/shared/feedback/RingToast/QuestionToast';
import UndoToast from '@/components/shared/feedback/RingToast/UndoToast';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { renderWithProviders } from '@/test/renderWithProviders';
import { t } from '@/test/t';

const Alerts = () => {
  const { alertSuccess, alertError } = useSnackbar();

  return (
    <>
      <button onClick={() => alertSuccess('היעד נמחק', { detail: 'יפן' })}>success</button>
      <button onClick={() => alertError('היעד לא נמחק. אפשר לנסות שוב.')}>error</button>
    </>
  );
};

const passTime = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

// The way out is animated on the browser's own clock, which fake timers do not move.
const expectGone = async (role: string) => {
  vi.useRealTimers();
  await waitFor(() => expect(screen.queryByRole(role)).not.toBeInTheDocument());
};

describe('snackbars', () => {
  afterEach(() => vi.useRealTimers());

  it('shows what happened, and to what', async () => {
    const { user } = renderWithProviders(<Alerts />);

    await user.click(screen.getByRole('button', { name: 'success' }));

    const toast = await screen.findByRole('status');
    expect(toast).toHaveTextContent('היעד נמחק');
    expect(toast).toHaveTextContent('יפן');
  });

  it('puts what to do about an error on its own line, and a newer message replaces an older one', async () => {
    const { user } = renderWithProviders(<Alerts />);

    await user.click(screen.getByRole('button', { name: 'success' }));
    await user.click(screen.getByRole('button', { name: 'error' }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('היעד לא נמחק')).toBeInTheDocument();
    expect(screen.getByText('אפשר לנסות שוב.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('היעד נמחק')).not.toBeInTheDocument());
  });

  it('leaves by itself, and an error stays longer', async () => {
    vi.useFakeTimers();
    renderWithProviders(<Alerts />);

    fireEvent.click(screen.getByRole('button', { name: 'error' }));
    passTime(7_500);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    passTime(1_000);
    await expectGone('alert');
  });

  it('stays while it is held', async () => {
    vi.useFakeTimers();
    renderWithProviders(<Alerts />);

    fireEvent.click(screen.getByRole('button', { name: 'success' }));
    fireEvent.pointerDown(screen.getByRole('status'));
    passTime(20_000);
    expect(screen.getByRole('status')).toBeInTheDocument();

    fireEvent.pointerUp(screen.getByRole('status'));
    passTime(4_500);
    await expectGone('status');
  });
});

describe('the undo snackbar', () => {
  const renderUndo = () => {
    const onUndo = vi.fn();
    const onExpire = vi.fn();
    const view = renderWithProviders(
      <UndoToast
        isOpen
        actionKey="1"
        title="העסקה נמחקה"
        detail="סופר"
        onUndo={onUndo}
        onExpire={onExpire}
      />
    );

    return { ...view, onUndo, onExpire };
  };

  it('undoes on a tap', async () => {
    const { user, onUndo } = renderUndo();

    await user.click(screen.getByRole('button', { name: t('common:buttons.undo') }));

    expect(onUndo).toHaveBeenCalledOnce();
  });

  it('expires when its ring runs out', () => {
    const { onExpire } = renderUndo();

    // React listens for the prefixed event where the browser has no AnimationEvent, as in jsdom.
    fireEvent(
      screen.getByTestId('undo-countdown'),
      new Event('webkitAnimationEnd', { bubbles: true })
    );

    expect(onExpire).toHaveBeenCalledOnce();
  });
});

describe('the question snackbar', () => {
  it('passes on both answers', async () => {
    const onConfirm = vi.fn();
    const onDismiss = vi.fn();
    const { user } = renderWithProviders(
      <QuestionToast
        count={6}
        title="עוד 6 עסקאות"
        question="לשייך?"
        confirmLabel="החל"
        dismissLabel="דלג"
        onConfirm={onConfirm}
        onDismiss={onDismiss}
      />
    );

    await user.click(screen.getByRole('button', { name: 'החל' }));
    await user.click(screen.getByRole('button', { name: 'דלג' }));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

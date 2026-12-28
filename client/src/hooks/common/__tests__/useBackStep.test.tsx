import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useBackStep } from '@/hooks/common/useBackStep';

const isOnBackStep = () => window.history.state?.isBackStep === true;

describe('the back button inside a dialog', () => {
  beforeEach(() => window.history.replaceState(null, '', '/categories'));

  it('goes one step back and stays on the page while there is a step to return to', async () => {
    const goBack = vi.fn(() => true);
    const { unmount } = renderHook(() => useBackStep(goBack));
    await waitFor(() => expect(isOnBackStep()).toBe(true));

    window.history.back();

    await waitFor(() => expect(goBack).toHaveBeenCalledTimes(1));
    expect(isOnBackStep()).toBe(true);
    expect(window.location.pathname).toBe('/categories');

    // Going back takes a moment, and the next test must not see it happen.
    unmount();
    await waitFor(() => expect(isOnBackStep()).toBe(false));
  });

  it('leaves nothing behind when the dialog closes another way', async () => {
    const { unmount } = renderHook(() => useBackStep(() => true));
    await waitFor(() => expect(isOnBackStep()).toBe(true));

    unmount();

    await waitFor(() => expect(isOnBackStep()).toBe(false));
  });
});

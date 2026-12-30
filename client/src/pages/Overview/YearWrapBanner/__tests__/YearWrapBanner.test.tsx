import { screen, waitForElementToBeRemoved } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ROUTES } from '@/constants/Routes';
import YearWrapBanner from '@/pages/Overview/YearWrapBanner';
import { renderWithProviders } from '@/test/renderWithProviders';

const openYearWrap = vi.hoisted(() => vi.fn());
const wrap = vi.hoisted(() => ({ kind: 'ready' }));

vi.mock('@/utils/israelToday', () => ({ getIsraelToday: () => '2026-12-30' }));
vi.mock('@/providers/YearWrapProvider', () => ({ useOpenYearWrap: () => openYearWrap }));
vi.mock('@/hooks/entities/useYearWrap', () => ({
  useYearWrap: (_year: number, isNeeded: boolean) => ({ data: isNeeded ? { wrap } : undefined }),
}));

const showBanner = () =>
  renderWithProviders(
    <MemoryRouter>
      <YearWrapBanner />
    </MemoryRouter>
  );

describe('the yearly wrap banner', () => {
  beforeEach(() => {
    localStorage.clear();
    openYearWrap.mockClear();
    wrap.kind = 'ready';
  });

  it('opens the wrap when it is ready', async () => {
    const { user } = showBanner();

    expect(screen.getByText('2026').parentElement).toHaveTextContent('הסיכום של 2026 מוכן!');
    await user.click(screen.getByRole('button', { name: 'לצפייה בסיכום' }));

    expect(openYearWrap).toHaveBeenCalledWith(2026, 'banner');
  });

  it('leads to making a wrap from a file when there is too little to show', () => {
    wrap.kind = 'notEnough';
    showBanner();

    expect(screen.getByRole('link', { name: 'ליצירת סיכום' })).toHaveAttribute(
      'href',
      ROUTES.YEAR_WRAP_URL
    );
  });

  it('leaves when closed and stays closed', async () => {
    const { user, unmount } = showBanner();
    const text = screen.getByText('2026');

    await user.click(screen.getByRole('button', { name: 'הסתרת ההודעה' }));
    await waitForElementToBeRemoved(text);
    unmount();
    showBanner();

    expect(screen.queryByText('2026')).not.toBeInTheDocument();
  });
});

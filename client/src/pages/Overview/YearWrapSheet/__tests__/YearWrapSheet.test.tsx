import { act, fireEvent, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ROUTES } from '@/constants/Routes';
import YearWrapSheet from '@/pages/Overview/YearWrapSheet';
import { DROPS_AFTER_MS, STAYS_MS } from '@/pages/Overview/YearWrapSheet/useTimedSheet';
import { renderWithProviders } from '@/test/renderWithProviders';

const openYearWrap = vi.hoisted(() => vi.fn());
const state = vi.hoisted(() => ({ kind: 'ready', today: '2026-12-30' }));

vi.mock('@/utils/israelToday', () => ({ getIsraelToday: () => state.today }));
vi.mock('@/hooks/common/useIsSmallScreen', () => ({ useIsSmallScreen: () => true }));
vi.mock('@/providers/YearWrapProvider', () => ({ useOpenYearWrap: () => openYearWrap }));
vi.mock('@/hooks/entities/useYearWrap', () => ({
  useYearWrap: (_year: number, isNeeded: boolean) => ({
    data: isNeeded ? { wrap: { kind: state.kind } } : undefined,
  }),
}));

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

const openOverview = () => {
  const view = renderWithProviders(
    <MemoryRouter>
      <YearWrapSheet />
    </MemoryRouter>
  );
  wait(DROPS_AFTER_MS);

  return view;
};

const findAction = () => screen.queryByRole('button', { name: 'לצפייה בסיכום' });

describe('the yearly wrap sheet', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    openYearWrap.mockClear();
    state.kind = 'ready';
    state.today = '2026-12-30';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens the wrap and goes back up', () => {
    openOverview();

    expect(screen.getByText('2026').parentElement).toHaveTextContent('הסיכום של 2026 מוכן!');
    fireEvent.click(findAction()!);

    expect(openYearWrap).toHaveBeenCalledWith(2026, 'banner');
    expect(findAction()).not.toBeInTheDocument();
  });

  it('leads to making a wrap from a file when there is too little to show', () => {
    state.kind = 'notEnough';
    openOverview();

    expect(screen.getByRole('link', { name: 'ליצירת סיכום' })).toHaveAttribute(
      'href',
      ROUTES.YEAR_WRAP_URL
    );
  });

  it('goes back up by itself, but not while someone points at it', () => {
    openOverview();
    fireEvent.mouseEnter(screen.getByText('2026'));
    wait(STAYS_MS * 2);
    expect(findAction()).toBeInTheDocument();

    fireEvent.mouseLeave(screen.getByText('2026'));
    wait(STAYS_MS);
    expect(findAction()).not.toBeInTheDocument();
  });

  it('drops once a day', () => {
    openOverview().unmount();
    openOverview().unmount();
    expect(findAction()).not.toBeInTheDocument();

    state.today = '2026-12-31';
    openOverview();
    expect(findAction()).toBeInTheDocument();
  });

  it('never returns that year once it was closed', () => {
    const { unmount } = openOverview();
    fireEvent.click(screen.getByRole('button', { name: 'הסתרת ההודעה' }));
    unmount();

    state.today = '2026-12-31';
    openOverview();
    expect(screen.queryByText('2026')).not.toBeInTheDocument();
  });

  it('is gone after January 7', () => {
    state.today = '2027-01-08';
    openOverview();

    expect(screen.queryByText('2026')).not.toBeInTheDocument();
  });
});
